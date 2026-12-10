# Trailglow

> **[trailglow.pages.dev](https://trailglow.pages.dev)**
> 
> See your run's map, pace, climbs and heart rate from a GPX or FIT file.

## View a run
Open the site, tap **Choose file** and pick your file.

## Share a run
1. Open the run.
2. Tap **Share run**, then **Create link**.
3. Tap **Copy link** and send it.

Anyone with the link can see the full run, including where you started and finished.

## Delete a shared run
1. Open your site address with **/admin** at the end.
2. Enter your password.
3. Tap **Delete** next to the run.

The link may still work for a minute or so.

## First-time setup (once only)
1. Put these files in a GitHub project.
2. In Cloudflare, go to **Workers & Pages** and create a **Pages** site from that GitHub project.
3. When asked for the output folder, type **public**.
4. Under **Storage**, create a **KV** space. This is where shared runs are saved.
5. In your site's **Settings**, under **Bindings**, add that KV space with the name **RUNS**.
6. In **Settings**, under **Variables and Secrets**, add a secret named **ADMIN_PASSWORD** with a long password.
7. Deploy the site again.

