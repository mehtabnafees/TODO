async function request(url, options = {}) {
  const config = {
    headers: { "Content-Type": "application/json" },
    ...options,
  };

  const response = await fetch(url, config);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Something went wrong");
  }

  return data;
}

export function getTasks(page = 1, status = "all", search = "") {
  const params = new URLSearchParams({ page });

  if (status && status !== "all") {
    params.set("status", status === "active" ? "in-progress" : status);
  }

  if (search) {
    params.set("title", search);
  }

  return request(`/tasks?${params}`);
}

export function createTask(title) {
  return request("/tasks", {
    method: "POST",
    body: JSON.stringify({ title: title.trim() }),
  });
}

export function updateTask(oldTitle, newTitle) {
  return request(`/tasks?title=${encodeURIComponent(oldTitle)}`, {
    method: "PUT",
    body: JSON.stringify({ title: newTitle }),
  });
}

export function completeTasks(taskIds, completed = true) {
  return request("/tasks", {
    method: "PATCH",
    body: JSON.stringify({ taskIds, completed }),
  });
}

export function deleteTask(title) {
  return request(`/tasks?title=${encodeURIComponent(title)}`, {
    method: "DELETE",
  });
}

export function clearCompleted() {
  return request("/tasks/completed", {
    method: "DELETE",
  });
}

export function getTasksCount() {
  return request("/tasks/count");
}
