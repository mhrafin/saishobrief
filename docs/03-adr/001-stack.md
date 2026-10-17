# Decision

We are going to keep both frontend and backend in Next.js. There won't be a separate backend for it. As for database we are going to use good old SQLITE.

# Reason

We are keeping borth FE and BE in Next.js so that we can use this project in other existing landing page without any friction. We choose sqlite for the same reason.

# Other Options

Among other options there are combination of Next.js + FastAPI, Astro + FastAPI, both of which will need a vps running. For a database there is PostgreSQL, which would have been a overkill for such a small project.
