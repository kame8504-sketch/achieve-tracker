"use strict";
const pug = require("pug");
const fs = require("node:fs");

function handleLogout(req, res) {
  res.writeHead(401, {
    "Content-Type": "text/html; charser=utf-8"
  });
  res.end(pug.renderFile("./views/logout.pug"));
}

function handleStyleCssFile(req, res) {
  res.writeHead(200, {
    "Content-Type": "text/css",
  });
  const file = fs.readFileSync("./public/style.css");
  res.end(file);
}

function handleNotFound(req, res) {
  res.writeHead(404, {
    "Content-Type": "text/html; charser=utf-8"
  });
  res.end(pug.renderFile("./views/404.pug"))
}

function handleBadRequest(req, res) {
  res.writeHead(400, {
    "Content-Type": "text/plain; charser=utf-8"
  });
  res.end("未対応のリクエストです");
}

module.exports = {
  handleLogout,
  handleStyleCssFile,
  handleNotFound,
  handleBadRequest,
};