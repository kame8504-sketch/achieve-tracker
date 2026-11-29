"use strict";
const taskHandler = require("./tasks-handler");
const util = require("./handler-util");

function route(req, res) {
  switch (req.url) {
    case "/tasks":
      taskHandler.handle(req, res);
      break;
    case "/logout":
      util.handleLogout(req, res);
      break;
    default:
      util.handleNotFound(req, res)
      break;
  }
}

module.exports = {
  route,
};