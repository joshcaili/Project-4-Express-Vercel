# Mangalist — Express and Supabase

Mangalist is a REST API for tracking manga. Add a title, look it up by ID, change its reading status, or filter the list to see what you plan to read next. Express handles the requests and Supabase stores the entries. Everyone who can reach the API shares the same list, so use sample data.

## Run locally

1. Open Terminal on macOS or PowerShell on Windows. Check that Node.js and npm are installed.

   ```sh
   node --version
   npm --version
   ```

   These instructions use Node.js 24. You can install it with npm from [nodejs.org](https://nodejs.org/).

2. Clone the project with Git.

   ```sh
   git clone https://github.com/joshcaili/Project-4-Express-Vercel.git
   cd Project-4-Express-Vercel
   ```

   You can also open the [GitHub repository](https://github.com/joshcaili/Project-4-Express-Vercel), choose **Code → Download ZIP**, unzip it and open a terminal in the folder containing `package.json`.

3. Install the dependencies.

   ```sh
   npm ci
   ```

4. Create a Supabase project and open **SQL Editor → New query**. Paste the whole block below and click **Run** once in a new database. If you already have a `manga` table, check it before running this.

   ```sql
   create table public.manga (
     id uuid primary key default gen_random_uuid(),
     title text not null check (trim(title) <> ''),
     author text not null default '',
     status text not null check (status in ('Reading', 'Completed', 'Plan to read')),
     mal_id integer unique check (mal_id > 0),
     created_at timestamptz not null default now()
   );

   alter table public.manga enable row level security;
   revoke all on public.manga from anon, authenticated;
   grant select, insert, update, delete on public.manga to service_role;
   ```

   Here is what the SQL does:

   - `create table` makes a place named `manga` to store entries. Each line inside the parentheses defines a column.
   - `primary key` gives every entry its own ID. `default gen_random_uuid()` makes that ID automatically.
   - `not null` means a value is required. `default ''` gives an entry an empty author when none is supplied.
   - `check` limits values. `trim(title)` removes spaces at the ends, and `<>` means “is not equal to,” so a title cannot be empty or spaces only. The status check allows the three choices used by the app.
   - `unique` prevents two entries from using the same MyAnimeList ID. `check (mal_id > 0)` allows only positive IDs when one is supplied.
   - `alter table ... enable row level security` turns on Supabase's table access rules. `revoke` removes access from browser roles. `grant` lets the server's `service_role` read and change entries.

   The API uses the server secret key for `service_role`. Keep that key in your environment file. Never put it in React code or a `VITE_...` variable.

5. Create a file named `.env` next to `package.json`. Replace both examples with your Supabase project URL and server secret key. Keep the key out of Git and browser code.

   ```dotenv
   SUPABASE_URL=https://your-project-ref.supabase.co
   SUPABASE_SECRET_KEY=your-server-secret-key
   ```

6. Start Express.

   ```sh
   npm run api
   ```

   Open [http://localhost:3000/](http://localhost:3000/). You should see `{"name":"Mangalist API"}`. Then open [the manga list](http://localhost:3000/api/manga) to check the database connection. A new table returns `[]`.

   Keep the terminal open while using the API. Press **Ctrl+C** to stop it. If you set `PORT` in `.env`, change the port in the links and in `requests.http` to match.

## Try the API

Open [requests.http](requests.http) in VS Code with the **REST Client** extension. Click **Send Request** above each request in order. The POST creates an entry for *Akira*. The next requests reuse its ID, change its status to `Completed`, then delete it. The final requests show how the API handles invalid input.

For a quick read-only example, open [manga marked Plan to read](http://localhost:3000/api/manga?status=Plan%20to%20read) in a browser.

## Endpoints

Send JSON with `Content-Type: application/json` for POST and PATCH. Replace `:id` with the UUID returned by POST. The three status values are `Reading`, `Completed` and `Plan to read`. Capitalization matters.

| Method | Path | Example request body | Example response |
| --- | --- | --- | --- |
| GET | `/` | None | 200 `{"name":"Mangalist API"}` |
| GET | `/api/manga` | None | 200 `[]` for an empty list, otherwise an array of entries ordered by creation time and ID |
| GET | `/api/manga?status=Reading` | None | 200 `[]` if no entries match, otherwise an array of matching entries |
| GET | `/api/manga/:id` | None | 200 with the entry shown below |
| POST | `/api/manga` | `{"title":"Akira","author":"Katsuhiro Otomo","status":"Plan to read"}` | 201 with the new entry shown below |
| PATCH | `/api/manga/:id` | `{"status":"Completed"}` | 200 with the same entry and `"status":"Completed"` |
| DELETE | `/api/manga/:id` | None | 204 with an empty body |

POST requires a nonblank `title` and a `status`. The optional `author` defaults to an empty string. You can also supply a unique positive integer `mal_id` for a MyAnimeList title. PATCH accepts one or more of `title`, `author` and `status`. Omitted fields keep their values.

### Example entry

```json
{
  "id": "a6473141-8d45-425a-8fc4-b8e6508b75ef",
  "title": "Akira",
  "author": "Katsuhiro Otomo",
  "status": "Plan to read",
  "mal_id": null,
  "created_at": "2026-11-01T12:00:00+00:00"
}
```

### Errors

| Status | Example cause | Response |
| --- | --- | --- |
| 400 | Blank title | `{"error":"A valid title is required."}` |
| 400 | Invalid UUID | `{"error":"Use a UUID for the manga id."}` |
| 400 | Malformed JSON | `{"error":"Send a valid JSON object."}` |
| 404 | No entry with that UUID | `{"error":"Manga not found."}` |
| 404 | Unknown route | `{"error":"Route not found."}` |
| 500 | Database request failed | `{"error":"Something went wrong."}` |

## React app

Run `npm run dev` to open the React app, usually at [http://localhost:5173/](http://localhost:5173/). It loads the catalog from Tenrai and saves **My manga** in your browser's local storage. Entries you create through the API appear in Supabase. The two lists are separate.

## Live API

[Project 4 on Vercel](https://project-4-express-vercel.vercel.app/)

```http
GET https://project-4-express-vercel.vercel.app/api/manga?status=Reading
```

The example above should return HTTP 200 and a JSON array of manga with the status `Reading`. An empty array means no entries match.

The first request after inactivity may take longer while a free-tier service wakes up. If it times out, wait briefly and retry.
