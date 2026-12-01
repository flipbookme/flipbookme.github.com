const DEFAULT_OWNER = 'igiteam';
const DEFAULT_REPO = 'pdftoflipbook';
const DEFAULT_WORKFLOW = 'convert-pdf.yml';
const DEFAULT_REF = 'main';

function isValidHttpUrl(raw) {
  try {
    const parsed = new URL(String(raw || '').trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function normalizeFormat(raw) {
  const val = String(raw || 'auto').trim().toLowerCase();
  return val === 'pdf' || val === 'cbz' ? val : 'auto';
}

function jsonResponse(statusCode, payload) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store'
    },
    body: JSON.stringify(payload)
  };
}

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
      },
      body: ''
    };
  }

  if (event.httpMethod !== 'POST') {
    return jsonResponse(405, { error: 'Method not allowed. Use POST.' });
  }

  const token = (process.env.GITHUB_TOKEN || '').trim();
  if (!token) {
    return jsonResponse(500, {
      error: 'Missing GITHUB_TOKEN environment variable on Netlify.'
    });
  }

  let body;
  try {
    body = JSON.parse(event.body || '{}');
  } catch {
    return jsonResponse(400, { error: 'Invalid JSON body.' });
  }

  const sourceUrl = (body.source_url || body.pdf_url || '').trim();
  const title = (body.title || '').trim().slice(0, 120);
  const format = normalizeFormat(body.format);

  if (!isValidHttpUrl(sourceUrl)) {
    return jsonResponse(400, {
      error: 'A valid http:// or https:// source_url is required.'
    });
  }

  const owner = (process.env.GH_OWNER || DEFAULT_OWNER).trim();
  const repo = (process.env.GH_REPO || DEFAULT_REPO).trim();
  const workflowFile = (process.env.GH_WORKFLOW_FILE || DEFAULT_WORKFLOW).trim();
  const ref = (process.env.GH_REF || DEFAULT_REF).trim();

  const dispatchUrl = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/actions/workflows/${encodeURIComponent(workflowFile)}/dispatches`;

  try {
    const ghRes = await fetch(dispatchUrl, {
      method: 'POST',
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'User-Agent': 'pdftoflipbook-netlify-dispatcher'
      },
      body: JSON.stringify({
        ref,
        inputs: {
          pdf_url: sourceUrl,
          format,
          title
        }
      })
    });

    if (ghRes.status === 204 || ghRes.ok) {
      return jsonResponse(202, {
        success: true,
        message: 'GitHub Actions workflow dispatched.',
        workflow: workflowFile,
        ref,
        pdf_url: sourceUrl,
        format,
        title: title || null
      });
    }

    const errText = await ghRes.text();
    let errDetail = errText;
    try {
      const parsedErr = JSON.parse(errText);
      errDetail = parsedErr.message || errText;
    } catch {
      // Keep raw text when response is not JSON
    }

    return jsonResponse(ghRes.status, {
      error: `GitHub API error (${ghRes.status}): ${errDetail}`
    });
  } catch (err) {
    return jsonResponse(500, {
      error: err.message || 'Failed to dispatch GitHub workflow.'
    });
  }
};
