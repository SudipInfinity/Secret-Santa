const escapeHtml = (value = '') =>
  String(value).replace(/[&<>"']/g, (char) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]
  ));

// Builds the HTML email each participant receives with their private link.
export const buildEmailHtml = ({ name = '', link = '', budget = '', exchangeDate = '', customRules = '' }) => {
  const safeName = escapeHtml(name);
  const safeLink = escapeHtml(link);
  const safeRules = escapeHtml(customRules);

  const details = [
    budget
      ? `<tr><td style="padding:2px 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#143526;"><strong>Minimum budget:</strong> NPR ${escapeHtml(budget)}</td></tr>`
      : '',
    exchangeDate
      ? `<tr><td style="padding:2px 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#143526;"><strong>Exchange date:</strong> ${escapeHtml(exchangeDate)}</td></tr>`
      : '',
    customRules
      ? `<tr><td style="padding:6px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#143526;white-space:pre-wrap;"><strong>Rules:</strong> ${safeRules}</td></tr>`
      : '',
  ].join('');

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>You're a Secret Santa!</title>
  </head>
  <body style="margin:0;padding:0;background:#fdf6e8;">
    <div style="display:none;max-height:0;overflow:hidden;">Your Secret Santa match is waiting - open your private link 🎁</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fdf6e8;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fffdf7;border-radius:20px;overflow:hidden;border:1px solid #eadfca;">

            <tr>
              <td style="background:#0a1f17;padding:28px;text-align:center;">
                <p style="margin:0;font-size:30px;line-height:1;">🎄</p>
                <h1 style="margin:10px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:22px;letter-spacing:2px;color:#f8f3e6;">SECRET SANTA</h1>
              </td>
            </tr>

            <tr>
              <td style="padding:32px 28px;">
                <p style="margin:0 0 8px;font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:bold;letter-spacing:3px;text-transform:uppercase;color:#d64545;">The draw is done</p>
                <h2 style="margin:0 0 12px;font-family:Georgia,'Times New Roman',serif;font-size:26px;line-height:1.25;color:#143526;">Hi ${safeName}, you're a Secret Santa! 🎁</h2>
                <p style="margin:0 0 24px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.6;color:#4b5e54;">
                  Someone in your group is getting a gift from you. Open your private link to see who you're gifting - and remember, it's a secret!
                </p>

                <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto 24px;">
                  <tr>
                    <td style="border-radius:999px;background:#f0c04a;">
                      <a href="${safeLink}" style="display:inline-block;padding:14px 32px;font-family:Arial,Helvetica,sans-serif;font-size:15px;font-weight:bold;color:#111827;text-decoration:none;">🎁 See who I'm gifting</a>
                    </td>
                  </tr>
                </table>

                ${details ? `
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px;">
                  <tr>
                    <td style="background:#fdf6e8;border-radius:12px;padding:16px;">
                      <p style="margin:0 0 6px;font-family:Arial,Helvetica,sans-serif;font-size:10px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:#8a958d;">The details</p>
                      <table role="presentation" cellpadding="0" cellspacing="0">${details}</table>
                    </td>
                  </tr>
                </table>` : ''}

                <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#8a958d;text-align:center;">🤫 Keep it secret, keep it magical!</p>
              </td>
            </tr>

            <tr>
              <td style="padding:16px 28px 24px;border-top:1px solid #eadfca;">
                <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:11px;color:#9aa89f;text-align:center;">Sent with 🎄 by your Secret Santa organizer</p>
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
};
