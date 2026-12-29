export function renderRegistrationOtpEmail(otp: string): string {
  const safeOtp = otp.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });

  return `<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
  <body style="margin:0;background:#f4f6f8;font-family:Arial,Helvetica,sans-serif;color:#17202a">
    <main style="max-width:520px;margin:32px auto;padding:32px;background:#ffffff;border-radius:12px">
      <h1 style="margin:0 0 16px;font-size:22px">Registration verification</h1>
      <p style="margin:0 0 20px;line-height:1.6">Use this one-time code to approve the registration request:</p>
      <p style="margin:0;padding:18px;text-align:center;background:#f4f6f8;border-radius:8px;font-size:32px;font-weight:700;letter-spacing:8px">${safeOtp}</p>
      <p style="margin:20px 0 0;color:#59636e;font-size:14px;line-height:1.5">This code expires in 10 minutes. If you did not expect this request, you can ignore this email.</p>
    </main>
  </body>
</html>`;
}
