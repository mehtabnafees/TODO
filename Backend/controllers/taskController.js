const { ObjectId } = require("mongodb");
const { getTasksCollection } = require("../database/database");

    
const sendJSON = (res, statusCode, data) => {
    res.writeHead(statusCode, {
        "Content-Type": "application/json"
    });

    res.end(JSON.stringify(data));
};


const parseRequestBody = (req) => {
    return new Promise((resolve, reject) => {

        let body = "";

        req.on("data", (chunk) => {
            body += chunk.toString();
        });

        req.on("end", () => {

            if (!body) {
                resolve({});
                return;
            }

            try {
                resolve(JSON.parse(body));
            } catch (error) {
                reject(new Error("Invalid JSON"));
            }

        });

        req.on("error", (error) => reject(error));

    });
};


const formatTask = (task) => {
    return {
        id: task._id.toString(),
        title: task.title,
        description:task.description,
        status: task.completed ? "Completed" : "In Progress",
        createdAt: task.createdAt
    };
};

const handleGetTasks = async (req, res) => {
    try {
        const tasksCollection = getTasksCollection();

        const url = new URL(req.url, `http://${req.headers.host}`);

        const title = url.searchParams.get("title");
        const status = url.searchParams.get("status");

        const page = parseInt(url.searchParams.get("page")) || 1;
        const limit = 5;
        const skip = (page - 1) * limit;

        let filter = {};

        if (title) {
            filter.title = {
                $regex: title,
                $options: "i"
            };
        }

        if (status) {
            const normalizedStatus = status.trim().toLowerCase();

            if (normalizedStatus === "completed") {
                filter.completed = true;
            } else if (
                normalizedStatus === "inprogress" ||
                normalizedStatus === "in-progress"
            ) {
                filter.completed = false;
            }
        }

        const result = await tasksCollection.aggregate([

            {
                $match: filter
            },

            {
                $facet: {

                    tasks: [

                        {
                            $sort: {
                                createdAt: -1
                            }
                        },

                        {
                            $skip: skip
                        },

                        {
                            $limit: limit
                        }

                    ],

                    totalCount: [

                        {
                            $count: "totalTasks"
                        }

                    ]

                }
            }

        ]).toArray();

        const tasks = result[0].tasks;
        const totalTasks =
            result[0].totalCount.length > 0
                ? result[0].totalCount[0].totalTasks
                : 0;

        sendJSON(res, 200, {
            currentPage: page,
            totalPages: Math.ceil(totalTasks / limit),
            totalTasks,
            tasks: tasks.map(formatTask)
        });

    } catch (error) {
        console.log(error.message);

        sendJSON(res, 500, {
            error: "Failed to fetch tasks"
        });
    }
};

const handleGetTasksCount = async (req, res) => {
    try {
        const tasksCollection = getTasksCollection();

        const total = await tasksCollection.countDocuments();
        const completed = await tasksCollection.countDocuments({ completed: true });
        const inProgress = await tasksCollection.countDocuments({ completed: false });

        sendJSON(res, 200, {
            total,
            completed,
            inProgress
        });
    } catch (error) {
        console.log(error.message);
        sendJSON(res, 500, { error: "Failed to fetch task counts" });
    }
};
const handleAddTask = async (req, res) => {
    try {

        const body = await parseRequestBody(req);

        const title = body.title?.trim();

        if (!title) {
            return sendJSON(res, 400, {
                error: "Title is required"
            });
        }

        const task = {
            title,
            completed: false,
            createdAt: new Date()
        };

        const tasksCollection = getTasksCollection();

        const result = await tasksCollection.insertOne(task);

        console.log(result);

        sendJSON(res, 201, {
            _id: result.insertedId,
            title: task.title,
            status: "In Progress",
            createdAt: task.createdAt
        });

    } catch (error) {

        console.log(error);

    }
};

const handleUpdateTask = async (req, res) => {
    try {

   
        const url = new URL(req.url, `http://${req.headers.host}`);
        const oldTitle = url.searchParams.get("title");

        // Get new title from body
        const body = await parseRequestBody(req);
        const newTitle = body.title?.trim();

        if (!oldTitle) {
            return sendJSON(res, 400, {
                error: "Old title is required in query params"
            });
        }

        if (!newTitle) {
            return sendJSON(res, 400, {
                error: "New title is required in body"
            });
        }

        const tasksCollection = getTasksCollection();

        const result = await tasksCollection.updateOne(
            { title: oldTitle },
            {
                $set: {
                    title: newTitle
                }
            }
        );

        if (result.matchedCount === 0) {
            return sendJSON(res, 404, {
                error: "Task not found"
            });
        }

        sendJSON(res, 200, {
            message: "Task updated successfully"
        });

    } catch (error) {

        console.log(error.message);

        sendJSON(res, 500, {
            error: "Internal Server Error"
        });

    }
};

const handleDeleteTask = async (req, res) => {

    try {

        // Get title from query params
        const url = new URL(req.url, `http://${req.headers.host}`);
        const title = url.searchParams.get("title");

        if (!title) {
            return sendJSON(res, 400, {
                error: "Title is required in query params"
            });
        }

        const tasksCollection = getTasksCollection();

        const result = await tasksCollection.deleteOne({
            title: title
        });

        if (result.deletedCount === 0) {
            return sendJSON(res, 404, {
                error: "Task not found"
            });
        }

        sendJSON(res, 200, {
            message: "Task deleted successfully"
        });

    } catch (error) {

        console.log(error.message);

        sendJSON(res, 500, {
            error: "Internal Server Error"
        });

    }

};

const handleCompleteTask = async (req, res) => {
    try {

        const body = await parseRequestBody(req);
        const { taskIds, completed } = body;

        if (!Array.isArray(taskIds) || taskIds.length === 0) {
            return sendJSON(res, 400, {
                error: "taskIds must be a non-empty array"
            });
        }

        const objectIds = taskIds.map(id => new ObjectId(id));

        const tasksCollection = getTasksCollection();

        const result = await tasksCollection.updateMany(
            {
                _id: {
                    $in: objectIds
                }
            },
            {
                $set: {
                    completed: completed !== undefined ? completed : true
                }
            }
        );

        return sendJSON(res, 200, {
            message: "Tasks updated successfully",
            matchedCount: result.matchedCount,
            modifiedCount: result.modifiedCount
        });

    } catch (error) {

        console.log(error);

        return sendJSON(res, 500, {
            error: "Internal Server Error"
        });
    }
};

const handleDeleteCompletedTasks = async (req, res) => {
    try {
        const tasksCollection = getTasksCollection();

        const result = await tasksCollection.deleteMany({
            completed: true
        });

        return sendJSON(res, 200, {
            message: "Completed tasks deleted successfully",
            deletedCount: result.deletedCount
        });

    } catch (error) {

        console.log(error.message);

        return sendJSON(res, 500, {
            error: "Internal Server Error"
        });
    }
};

module.exports = {

    handleGetTasks,

    handleAddTask,

    handleUpdateTask,

    handleDeleteTask,

    handleDeleteCompletedTasks,
    handleCompleteTask,
    handleGetTasksCount

};
