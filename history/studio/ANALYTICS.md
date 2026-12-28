# Letting the manager see how long people stay (about 5 minutes, once)

Views tell us whether YouTube shows a video. How many swipe away and at which second they leave is only in YouTube Studio, and the channel's sign-in may only upload. This adds a second key that may **only read**. It can't upload, change or delete anything. Rellz does this himself; no Claude ever asks for the key or sees it.

1. Open https://console.cloud.google.com with the project that uploads for this channel. APIs and services, Library: look for **YouTube Analytics API**, press Enable.
2. Open https://developers.google.com/oauthplayground. Press the gear at the top right, tick **Use your own OAuth credentials**, and put in the client ID and client secret of that project (Google Cloud, APIs and services, Credentials).
3. In step 1 on the left, paste this into the box at the bottom and press Authorize APIs:
   `https://www.googleapis.com/auth/yt-analytics.readonly https://www.googleapis.com/auth/youtube.readonly`
   Choose the channel **My History Animated**.
4. Press **Exchange authorization code for tokens** and copy the **refresh token**.
5. On GitHub: the repo territory-clash, Settings, Secrets and variables, Actions, New repository secret. Name `YT_ANALYTICS_TOKEN`, paste, save.

From the next hour on, the report shows for every video how many stayed, how much they watched, where they left and where the views came from. Good to know: this repo is public, so these numbers can be seen by anybody who finds it, like everything else in it.
