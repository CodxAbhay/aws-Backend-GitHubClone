const express = require("express");
const dotenv = require("dotenv");
const cores = require("cors"); // this is for security purpose to allow only specific frontend to access backend
const mongoose = require("mongoose");
const bodyParser = require("body-parser"); // to parse the incoming request body
const http = require("http");

const { Server } = require("socket.io");

const mainRouter = require("./routes/main.router");
// app.use(cores());

const yargs = require("yargs");
const { hideBin } = require("yargs/helpers");

// controllers
const { initRepo } = require("./controllers/init");
const { addRepo } = require("./controllers/add");
const { commitRepo } = require("./controllers/commit");
const { pushRepo } = require("./controllers/push");
const { pullRepo } = require("./controllers/pull");
const { revertRepo } = require("./controllers/revert");

// load environment variables to current file
dotenv.config();

yargs(hideBin(process.argv))
  .command("start", "starts the new server", {}, startServer)
  .command("init", "Initialize the new repo", {}, initRepo)
  .command(
    "add <file>",
    "Add a file to the repo",
    (yargs) => {
      yargs.positional("file", {
        describe: "Add file to staging area",
        type: "string",
      });
    },
    (argv) => {
      addRepo(argv.file);
    }
  )
  .command(
    "commit <message>",
    "Commit the changes",
    (yargs) => {
      yargs.positional("message", {
        describe: "Commit message",
        type: "string",
      });
    },
    (argv) => {
      commitRepo(argv.file);
    }
  )

  .command("push", "Push the changes to remote repository", () => {}, pushRepo)
  .command(
    "pull",
    "Pull the changes from remote repository",
    () => {},
    pullRepo
  )
  .command(
    "revert <commitId>",
    "Revert to a specific commit",
    (yargs) => {
      yargs.positional("commitId", {
        describe: "Commit ID to revert to",
        type: "string",
      });
    },
    (argv) => {
      revertRepo(argv.commitId);
    }
  )

  .demandCommand(1, "You need at least one command before moving on")
  .help().argv;


function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3002;

  app.use(bodyParser.json());
  app.use(express.json());

  app.use(cores({ origin: "*" }));
  
  // connect to mongodb
  const mongoURI = process.env.MONGODB_URI;
  mongoose
    .connect(mongoURI)
    .then(() => {
      console.log("Connected to MongoDB");
    })
    .catch((err) => {
      console.error("Error connecting to MongoDB:", err);
    });

  
  app.use("/", mainRouter);

  // now Using cores to use socke.io this will allow frontend to access backend
  app.use(cores( {origin: "*"} )); // allow all origins for testing purpose
  app.get("/", (req, res) => {
    res.send("Server is running");
  });

  let user = "TestUser";
  const httpServer = http.createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*", // allow all kind of requests for testing purpose
      methods: ["GET", "POST", "PUT", "DELETE"],
    },
  });

  // socket.io connection handler 
  io.on("connection", (socket) => {
    socket.on("New User Joined", (UserId) => {
      user = UserId;
      console.log("======");
      console.log(`User connected: ${user}`);
      console.log("======");
      socket.join(user);

    });
  });

  const db = mongoose.connection;
  db.once("open", async() => {
    console.log("CURD Operations will be handled here");
    
  });

  httpServer.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}
