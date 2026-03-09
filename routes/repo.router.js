const express = require("express");
const repoController = require("../controllers/repoController")

const repoRouter = express.Router();

repoRouter.post("/repo/create", repoController.createRepository);
repoRouter.get("/repo/all", repoController.getAllRepository);
repoRouter.get("/repo/:id", repoController.fetchRepositoryById);

repoRouter.get("/repo/name/:name", repoController.fetchRepositoryByName);
repoRouter.get("/repo/user/:userId", repoController.fetchRepositoriesByCurrentUser);
repoRouter.put("/repo/update/:id", repoController.updateRepositoryByID);
repoRouter.delete("/repo/delete/:id", repoController.deleteRepositoryByID);
repoRouter.patch("/repo/toggel/:id", repoController.toggelVisibilityByID);

// ⭐ STAR SYSTEM
repoRouter.patch("/repo/star/:id", repoController.toggleStarRepository);

// repoRouter.get("/repo/starred/:userId", repoController.fetchStarredRepositories);


// ⭐ GET USER STARRED REPOS
repoRouter.get("/repo/starred/:userId", repoController.getStarredRepositories);


module.exports = repoRouter;