const exp = require("express");
const fs = require("fs");
const fsp = require("fs").promises;

const app = exp();
const port = process.env.PORT || 8000;

app.get("/", (rq, rs) => {
  rs.send(`<ul><a href="/callback">Callbacks</a><br>
        <a href="/promise">Promises</a><br>
        <a href="/async">Async/Await</a><br>
        <a href="/file">File</a><br>
        <a href="/chain">Chain</a><br>
        </ul>`);
});

//Callbacks
app.get("/callback", (rq, rs) => {
  fs.readFile("dummyData.txt", "utf8", (err, data) => {
    if (err) {
      console.error(err);
      return rs.status(500).send("Error reading data");
    }
    setTimeout(() => {
      const content = `
            <h1>The server is live</h1><br>
            <h2>${data}</h2>`;
      rs.send(content);
    }, 1000);
  });
});

//Promises
app.get("/promise", (rq, rs) => {
  fsp
    .readFile("dummyData.txt", "utf8")
    .then((d) => {
      const content = `
             <h1>The server is live</h1><br>
             <h2>${d}</h2>`;
      rs.send(content);
    })
    .catch((e) => {
      console.error(e);
      return rs.status(500).send("Error reading data");
    });
});

//async/await
app.get("/async", async (rq, rs) => {
  try {
    const content = await data();
    rs.send(content);
  } catch (error) {
    console.error(error);
    rs.status(500).send("Error loading data");
  }
});

async function data() {
  const data = await fsp.readFile("dummyData.txt", "utf8");
  return `
             <h1>The server is live</h1><br>
             <h2>${data}</h2>`;
}

//File read
app.get("/file", (rq, rs) => {
  try {
    rs.send(fs.readFileSync("dummyData.txt", "utf8"));
  } catch (error) {
    console.error(error);
    rs.status(500).send("Error reading data");
  }
});

//Chain w/ artificial delays
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
app.get("/chain", async (rq, rs) => {
  try {
    console.log("Logging in...");
    await fsp.writeFile("chainData.txt", "Login Complete \n");
    console.log("Fetching user data...");
    await wait(5000);
    await fsp.appendFile("chainData.txt", "Fetched user data \n");
    console.log("Rendering UI...");
    await wait(5000);
    await fsp.appendFile("chainData.txt", "Rendered UI");
    await wait(5000);
    const data = await fsp.readFile("chainData.txt", "utf8");
    const content = `
             <h1>The server is live</h1><br>
             ${data}`;
    rs.send(content);
  } catch (e) {
    console.error(e);
    rs.status(500).send("Error reading data");
  }
});

const onStart = () => {
  console.log(`The server is running on http://localhost:${port}`);
};

app.listen(port, onStart);
