// Filled in after the Apps Script web app is deployed and the Google sign-in client exists.
// Neither value is secret: the web app checks every request, and a Google client ID is public by design.
window.QUEUE_CONFIG = {
  api: 'https://script.google.com/macros/s/AKfycbydMa-rDlH-xtNyzwQ5j6gF_ivis81e6UPEOgCwng9N-RzVTyNrmHSBmFccc0QTUbHy/exec',
  jcPhoto: 'jc.jpg',   // JC's face on every reply, always (his pick, 12-16)
  billingPortal: 'https://billing.stripe.com/p/login/aFabJ393j4e73gn7303F600',   // Stripe's customer portal login link, public by design. Only a fallback: Manage subscription opens the client's own page directly. Empty: clients are told to email instead
  googleClientId: '317876462242-l5o3k6dt62q9nvtvj0osqs8uo00mcbtv.apps.googleusercontent.com',
};
