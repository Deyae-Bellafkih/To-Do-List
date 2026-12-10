
const todoForm = document.getElementById("todoForm");
const todoInput = document.getElementById("todoInput");
const todoList = document.getElementById("todoList");
const todoCategory = document.getElementById("todoCategory");
const categoryFilter = document.getElementById("categoryFilter");

async function fetchTodos() {
  try {
    const response = await fetch("/api/todos");

    if (!response.ok) {
      throw new Error("Failed to fetch todos");
    }

    
const todos = await response.json();
todoList.innerHTML = "";

const selectedCategory = categoryFilter.value;

const filteredTodos = todos.filter((todo) => {
    return selectedCategory === "all" ||
           (todo.category || "Altro") === selectedCategory;
});

filteredTodos.forEach((todo) => {

      const li = document.createElement("li");

      li.className = todo.completed
        ? "todo-item completed"
        : "todo-item";

      li.dataset.id = todo.id;
      li.dataset.completed = todo.completed;

      li.innerHTML = `
        <input type="text" disabled>

        <input type="checkbox"
          ${todo.completed ? "checked" : ""}
          onchange="toggleTodo(${todo.id}, this.checked)">

        
<select class="category" disabled>
    <option value="Scuola">Scuola</option>
    <option value="Lavoro">Lavoro</option>
    <option value="Personale">Personale</option>
    <option value="Sport">Sport</option>
    <option value="Altro">Altro</option>
</select>


        <span>Creato il: ${todo.created_at
          ? new Date(todo.created_at.replace(" ", "T") + "Z").toLocaleString("it-IT")
          : "Data non disponibile"
        }</span>

        <span>Ultima modifica: ${todo.updated_at
          ? new Date(todo.updated_at.replace(" ", "T") + "Z").toLocaleString("it-IT")
          : "Mai modificato"
        }</span>

        <button onclick="editTodo(${todo.id})">Edit</button>
        <button onclick="deleteTodo(${todo.id})">Delete</button>
      `;

      li.querySelector('input[type="text"]').value = todo.title;

      li.querySelector(".category").value =
    todo.category || "Altro";

      todoList.appendChild(li);
    });

  } catch (error) {
    console.error("Error fetching todos", error);
  }
}

// Add new todo

async function addTodo(title, category) {
  try {
    const response = await fetch("/api/todos", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title, category }),
    });

    if (!response.ok) {
      throw new Error("Errore durante la creazione");
    }

    await fetchTodos();
    return true;
  } catch (error) {
    console.error(error);
    return false;
  }
}


// Edit a todo


async function editTodo(id) {
  const li = document.querySelector(`[data-id='${id}']`);
  const input = li.querySelector('input[type="text"]');
  const category = li.querySelector(".category");
  const button = li.querySelector("button");

  input.disabled = false;
  category.disabled = false;
  input.focus();

  button.textContent = "Save";

  button.onclick = async function () {
      try {
          const response = await fetch(`/api/todos/${id}`, {
              method: "PUT",
              headers: {
                  "Content-Type": "application/json",
              },
              body: JSON.stringify({
                  title: input.value,
                  category: category.value,
                  completed: li.querySelector(
                      'input[type="checkbox"]'
                  ).checked ? 1 : 0,
              }),
          });

          if (!response.ok) {
              throw new Error("Errore nel salvataggio");
          }

          await fetchTodos();

      } catch (error) {
          console.error(error);
          alert("Errore durante il salvataggio");
      }
  };
}



async function toggleTodo(id, checked) {
  const li = document.querySelector(`[data-id='${id}']`);
  const title = li.querySelector('input[type="text"]').value;

  try {
    const response = await fetch(`/api/todos/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: title,
        completed: checked ? 1 : 0,
      }),
    });

    if (!response.ok) {
      throw new Error("Errore durante l'aggiornamento");
    }

    await fetchTodos();
  } catch (error) {
    console.error(error);
    await fetchTodos();
  }
}


// Delete a todo
async function deleteTodo(id) {
  await fetch(`/api/todos/${id}`, {
    method: "DELETE",
  });

  fetchTodos();
}


// Handle form submission
todoForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const title = todoInput.value;
  const category = todoCategory.value;

  if (await addTodo(title, category)) {
    todoForm.reset();
  }
});


fetchTodos();
categoryFilter.addEventListener("change", fetchTodos);