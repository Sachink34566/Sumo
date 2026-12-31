# Blinkit clone: .NET 6 Web API + Angular 18

| Folder | What it is |
|---|---|
| `backend` | .NET 6 Web API, EF Core, PostgreSQL, JWT, images saved in a local folder |
| `frontend` | Angular 18 (standalone components, signals), Tailwind CSS |

## Run it on your computer

You need: the .NET 6 SDK, Node.js 18, 20 or 22, and PostgreSQL.
A newer .NET SDK can build the project, but the .NET 6 runtime (ASP.NET Core 6.0) must also be installed to run it.

**1. Backend**

Set your PostgreSQL password in `backend/Blinkit.Api/appsettings.Development.json`, in `ConnectionStrings:Default`. Then:

```
cd backend/Blinkit.Api
dotnet run
```

The first run creates the `blinkit` database, all tables and one admin user. The API runs on http://localhost:5080.

**2. Frontend** (second terminal)

```
cd frontend
npm install
npm start
```

Open http://localhost:4200.

**3. Login as admin**

Email `admin@blinkit.local`, password `Admin@12345` (development only, from `appsettings.Development.json`).
Add a category, then a sub category, then products.

## Images

- Saved in `backend/Blinkit.Api/uploads`. The database stores only the path, such as `/uploads/ab12.png`.
- JPG, PNG, WEBP and GIF, up to 5 MB. Change the folder or limit under `Storage` in `appsettings.json`.
- In production, set `Storage:UploadPath` to a folder outside the app, so a new deployment does not delete the images. Back it up together with the database.

## How the JWT login works

1. Login returns an access token (15 minutes). Angular keeps it in memory and sends it as `Authorization: Bearer ...`.
2. Login also sets a refresh token (7 days) in an HttpOnly cookie. The database stores only its hash.
3. When the access token expires, the interceptor in `frontend/src/app/core/interceptors.ts` gets a new one and repeats the request.
4. Each refresh token works once. If an old one is used again, all sessions of that user end.

## Email and online payment

Both are optional.

- **Email (Resend):** without a key, Development prints the email in the API console, including the verify link and the OTP. Set `Email:ResendApiKey` and `Email:From`.
- **Stripe:** without keys, "Online Payment" shows a message and cash on delivery still works. Set `Stripe:SecretKey` and `Stripe:WebhookSecret`, and point a Stripe webhook for `checkout.session.completed` to `https://your-api/api/order/webhook`.

Keep secrets out of Git. On your computer use user secrets:

```
dotnet user-secrets set "Email:ResendApiKey" "your-key"
```

## Production settings

Set these as environment variables on the server (two underscores between the parts):

| Variable | Value |
|---|---|
| `ConnectionStrings__Default` | PostgreSQL connection string |
| `Jwt__SigningKey` | Random text, at least 32 characters |
| `App__FrontendUrl` | Address of the Angular site |
| `App__CorsOrigins__0` | Same address, only needed if the API is on another domain |
| `Storage__UploadPath` | For example `/var/www/blinkit-uploads` |
| `Admin__Email`, `Admin__Password` | First admin. Remove after the first start |
| `Database__AutoMigrate` | `true` to update tables at start |

The simplest setup is one domain: the web server serves the Angular `dist/frontend/browser` folder (with unknown paths sent to `index.html`) and forwards `/api` and `/uploads` to the API. HTTPS is required, because the login cookie is sent only over HTTPS.

If the API is on a completely different site, set `apiUrl` in `frontend/src/environments/environment.ts` and set `Jwt__CookieSameSite` to `None`.

On IIS, remove the WebDAV module for the API site. It blocks PUT and DELETE requests.

## Changing the database

```
dotnet tool install --global dotnet-ef --version 6.0.36
cd backend/Blinkit.Api
dotnet ef migrations add YourChangeName
```

Development applies new migrations when the API starts.

## Different from the old Express app

- Reset password needs the OTP step. Before, anyone could change any user's password by knowing the email.
- Category, sub category and image upload are admin only. Before, any logged-in user could use them.
- The server calculates order prices from the database. Before, it trusted the prices sent by the browser.
- The Stripe webhook checks Stripe's signature.
- Email verification uses a random code instead of the user id, and the page for it now exists.
- `logout` is now POST, and `reset-password` needs a `resetToken`. Other routes are the same.
- Product lists load more items while scrolling. Before, only the first 8 were shown.
- As before, placing an order does not reduce stock.

The banner and product images came from the old project. Replace any that belong to the Blinkit company before you use the site publicly.
