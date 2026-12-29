function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

export function renderContactEmail(details: { name: string; email: string; subject: string; message: string }): string {
  const name = escapeHtml(details.name);
  const email = escapeHtml(details.email);
  const subject = escapeHtml(details.subject);
  const message = escapeHtml(details.message).replace(/\r?\n/g, "<br>");

  return `<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
  <body style="margin:0;background:#f5f5f5;padding:40px 16px;font-family:Arial,sans-serif;color:#171717">
    <main style="max-width:560px;margin:auto;background:#ffffff;border-radius:14px;padding:32px;color:#171717">
      <p style="font-size:13px;color:#888;letter-spacing:2px">PORTFOLIO / CONTACT</p>
      <h1 style="font-size:26px;margin-bottom:8px">Hey Arjun! 👋</h1>
      <p style="color:#666;font-size:14px">Someone wants to connect with you.</p>
      <div style="background:#f7f7f7;padding:20px;border-radius:10px;margin-top:24px">
        <p><strong>Name</strong><br>${name}</p>
        <p><strong>Email</strong><br><a href="mailto:${email}" style="color:inherit">${email}</a></p>
        <p><strong>Subject</strong><br>${subject}</p>
        <hr style="border:none;border-top:1px solid #ddd">
        <p><strong>Message</strong></p>
        <p style="line-height:1.7;color:#444">${message}</p>
      </div>
      <p style="font-size:12px;color:#999;margin-top:28px">Sent through your portfolio&apos;s Let&apos;s Connect form.</p>
      <p style="font-size:13px;color:#555">Your Portfolio · Let&apos;s build something together.</p>
    </main>
  </body>
</html>`;
}
