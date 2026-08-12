const {
    handleGetTasks,
    handleAddTask,
    handleUpdateTask,
    handleDeleteTask,
    handleDeleteCompletedTasks,
    handleCompleteTask,
    handleGetTasksCount
} = require("./controllers/taskController");

const requestListener = async (req, res) => {
   

    const { method, url } = req;

    
    const pathname = url.split("?")[0];

   
    const segments = pathname.split("/").filter(Boolean);

    try {
    
        if (pathname === "/tasks/count") {

            if (method === "GET") {
                return await handleGetTasksCount(req, res);
            }

            res.writeHead(405, {
                "Content-Type": "application/json"
            });

            return res.end(
                JSON.stringify({
                    error: `Method ${method} not allowed`
                })
            );

        }

        if (pathname === "/tasks") {

    console.log("TASK ROUTE");

    if (method === "GET") {
        return await handleGetTasks(req, res);
    }

    if (method === "POST") {
        return await handleAddTask(req, res);
    }

    if (method === "PUT") {
        return await handleUpdateTask(req, res);
    }

    if (method === "DELETE") {
        return await handleDeleteTask(req, res);
    }
if (method === "PATCH" ) {
    return handleCompleteTask(req, res);
}
if (method==="DELETE"){
    return await handleDeleteCompletedTasks(req,res)
}
    return res.end("Method not allowed");
}


        

        if (
            segments.length === 2 &&
            segments[0] === "tasks" &&
            segments[1] === "completed"
        ) {

           if (req.method === "DELETE" && pathname === "/tasks/completed") {
    return handleDeleteCompletedTasks(req, res);
}
            res.writeHead(405, {
                "Content-Type": "application/json"
            });

            return res.end(
                JSON.stringify({
                    error: `Method ${method} not allowed`
                })
            );
        }

       

        if (
            segments.length === 2 &&
            segments[0] === "tasks"
        ) {

            const taskId = segments[1];
            

           
    if (method === "PUT") {
        return await handleUpdateTask(req, res);
    }

            if (method === "DELETE") {
                return await handleDeleteTask(req, res, taskId);
            }

            res.writeHead(405, {
                "Content-Type": "application/json"
            });

            return res.end(
                JSON.stringify({
                    error: `Method ${method} not allowed`
                })
            );
        }

       

        res.writeHead(404, {
            "Content-Type": "application/json"
        });

        res.end(
            JSON.stringify({
                error: "Route not found"
            })
        );

    } catch (error) {

        console.log(error.message);

        res.writeHead(500, {
            "Content-Type": "application/json"
        });

        res.end(
            JSON.stringify({
                error: "Internal Server Error"
            })
        );

    }

};

module.exports = requestListener;