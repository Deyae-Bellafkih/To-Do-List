
import { Hono } from "hono";

const app = new Hono();

// 1. READ: legge tutti i task
app.get("/api/todos", async (c) => {
    const { results } = await c.env.DB
        .prepare("SELECT * FROM todos")
        .all();

    return c.json(results);
});


// 2. CREATE: aggiunge un nuovo task
app.post("/api/todos", async (c) => {
    const body = await c.req.json();

    if (!body.title) {
        return c.json({
            error: "Il titolo del task è obbligatorio"
        }, 400);
    }

    await c.env.DB
        .prepare(`
            INSERT INTO todos
            (title, completed, created_at, category)
            VALUES (?, 0, CURRENT_TIMESTAMP, ?)
        `)
        .bind(body.title, body.category || "Altro")
        .run();

    return c.json({ message: "Task aggiunto" }, 201);
});



// 3. UPDATE
app.put("/api/todos/:id", async (c) => {
    const id = Number(c.req.param("id"));
    const body = await c.req.json();

    const result = await c.env.DB
        .prepare(`
            UPDATE todos
            SET updated_at = CASE
                WHEN title != ?
                OR category != COALESCE(?, category)
                THEN CURRENT_TIMESTAMP
                ELSE updated_at
            END,
            title = ?,
            completed = ?,
            category = COALESCE(?, category)
            WHERE id = ?
        `)
        .bind(
            body.title,
            body.category ?? null,
            body.title,
            body.completed,
            body.category ?? null,
            id
        )
        .run();

    if (result.meta.changes === 0) {
        return c.json({ error: "Task non trovato" }, 404);
    }

    return c.json({ message: "Task aggiornato" });
});


// 4. DELETE: elimina un task
app.delete("/api/todos/:id", async (c) => {
    const id = c.req.param("id");

    await c.env.DB
        .prepare("DELETE FROM todos WHERE id = ?")
        .bind(id)
        .run();

    return c.json({ message: "Task eliminato" });
});

app.get("/api/ping", (c) => c.json({ ok: true }));

export default app;
