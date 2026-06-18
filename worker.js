// Optional Worker script — NOT wired up by default.
//
// The site deploys as pure static assets (see wrangler.toml), so this file
// isn't used unless you add `main = "./worker.js"` and `binding = "ASSETS"`
// under [assets] in wrangler.toml. It's included as a starting point for
// wiring up the contact form (js/main.js currently just shows a "doesn't
// send yet" message — see README.md for the three suggested options).
//
// Example: forward POSTs to /api/contact as an email via a service like
// Resend, MailChannels, or your own backend, then fall back to serving
// static assets for every other request.

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/contact" && request.method === "POST") {
      try {
        const data = await request.json();

        if (!data.name || !data.email || !data.message) {
          return new Response(
            JSON.stringify({ ok: false, error: "Missing required fields." }),
            { status: 400, headers: { "Content-Type": "application/json" } }
          );
        }

        // TODO: send the email via your provider of choice, e.g.:
        // await fetch("https://api.resend.com/emails", {
        //   method: "POST",
        //   headers: {
        //     Authorization: `Bearer ${env.RESEND_API_KEY}`,
        //     "Content-Type": "application/json",
        //   },
        //   body: JSON.stringify({
        //     from: "Portfolio Contact <noreply@rjhosting.org>",
        //     to: "info@admin.nexussecutechsolutions.com",
        //     subject: `New message from ${data.name}`,
        //     text: data.message,
        //   }),
        // });

        return new Response(JSON.stringify({ ok: true }), {
          headers: { "Content-Type": "application/json" },
        });
      } catch (err) {
        return new Response(
          JSON.stringify({ ok: false, error: "Invalid request." }),
          { status: 400, headers: { "Content-Type": "application/json" } }
        );
      }
    }

    // Everything else: serve the static site.
    return env.ASSETS.fetch(request);
  },
};
