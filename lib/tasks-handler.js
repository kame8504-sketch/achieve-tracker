"use strict";
const pug = require("pug");
const {PrismaClient} = require( "@prisma/client")
const prisma = new PrismaClient({ log: [ "query" ] });
const util = require("./handler-util")

const crypto = require("node:crypto");

const oneTimeTokenMap = new Map(); // キーをユーザ名、値をトークンとする連想配列
const oneTimeToken = crypto.randomBytes(8).toString("hex");

async function handle(req, res) {
  switch (req.method) {
    case "GET":
      res.writeHead(200, {
        "Content-type": "text/html; charset=utf-8"
      });
      const tasks = await prisma.task.findMany();
      
      oneTimeTokenMap.set(req.user, oneTimeToken);
      res.end(pug.renderFile("./views/tasks.pug", { 
        tasks,
        oneTimeToken
      }));
      break;
    case "POST":
      let body = "";
      req.on("data", (chunk) => {
        body += chunk;
      }).on("end", async () => {
        const params = new URLSearchParams(body);
        const curriculum = params.get("curriculum");
        const reports = parseInt(params.get("reports"));
        const deadline = new Date(params.get("deadline"));
        const requestedOneTimeToken = params.get("oneTimeToken");
        if (!curriculum || isNaN(reports) || !deadline) {
          handleRedirectPosts(req, res);
          return;
        }
        if (!requestedOneTimeToken) {
          util.handleBadRequest(req, res);
          return;
        }
        if (oneTimeTokenMap.get(req.user) !== requestedOneTimeToken) {
          util.handleBadRequest(req, res);
          return;
        }
        console.info(`送信されました: ${curriculum}, ${reports}, ${deadline}`);
        
        await prisma.task.create({
          data: {
            curriculum,
            reports,
            deadline
          }
        });
        oneTimeTokenMap.delete(req.user);
        handleRedirectPosts(req, res);
      });
      break;
    default:
      break;
  }
}


function handleRedirectPosts(req, res) {
  res.writeHead(303, {
    "Location": "/tasks"
  });
  res.end();
}

async function handleDelete(req, res) {
  switch (req.method) {
    case "POST":
      let body = "";
      req.on("data", (chunk) => {
        body += chunk;
      }).on("end", async () => {
        const params = new URLSearchParams(body);
        const id = parseInt(params.get("id"));
        const requestedOneTimeToken = params.get("oneTimeToken");
        if (!id) {
          util.handleRedirectPosts(req, res);
          return;
        }
        if (!requestedOneTimeToken) {
          util.handleBadRequest(req, res);
          return;
        }
        if (oneTimeTokenMap.get(req.user) !== requestedOneTimeToken) {
          util.handleBadRequest(req, res);
          return;
        }
        const task = await prisma.task.findUnique({
          where: { id }
        });
        if (!task) {
          util.handleBadRequest(req, res);
          return;
        }
        await prisma.task.delete({
          where: { id }
        });
        
        handleRedirectPosts(req, res);
      });
      break;
    default:
      util.handleRedirectPosts(req, res);
      break;
  }
  
}

module.exports = {
  handle,
  handleDelete,
};