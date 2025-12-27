const express = require("express");
const fs = require("fs");
const { resolve } = require("path");

const app = express();
const port = 3000;

app.use(express.json());

const filePath = resolve(__dirname, "users.json");

// 1
app.post("/user", (req, res) => {
  const { name, age, email } = req.body;

  if (!name || !email) {
    return res.status(400).json({ message: "Invalid data" });
  }

  fs.readFile(filePath, "utf-8", (err, data) => {
    if (err) return res.status(500).json({ message: "Error" });

    const users = JSON.parse(data);

    const exists = users.find((u) => u.email === email);
    if (exists) {
      return res.status(409).json({ message: "Email exists" });
    }

    const newUser = {
      id: users.length ? users[users.length - 1].id + 1 : 1,
      name,
      age,
      email,
    };

    users.push(newUser);

    fs.writeFile(filePath, JSON.stringify(users, null, 2), () => {
      res.status(201).json(newUser);
    });
  });
});

// 2
app.patch("/user/:id", (req, res) => {
  const id = Number(req.params.id);
  const { name, age, email } = req.body;

  fs.readFile(filePath, "utf-8", (err, data) => {
    if (err) return res.status(500).json({ message: "Error" });

    const users = JSON.parse(data);
    const index = users.findIndex((u) => u.id === id);

    if (index === -1)
      return res.status(404).json({ message: "User not found" });

    if (email) {
      const exists = users.find((u) => u.email === email && u.id !== id);
      if (exists) return res.status(409).json({ message: "Email exists" });
    }

    if (name) users[index].name = name;
    if (age) users[index].age = age;
    if (email) users[index].email = email;

    fs.writeFile(filePath, JSON.stringify(users, null, 2), () => {
      res.status(200).json(users[index]);
    });
  });
});

//  3
app.delete("/user/:id", (req, res) => {
  const id = Number(req.params.id || req.body.id);

  fs.readFile(filePath, "utf-8", (err, data) => {
    if (err) return res.status(500).json({ message: "Error" });

    const users = JSON.parse(data);
    const filtered = users.filter((u) => u.id !== id);

    if (filtered.length === users.length) {
      return res.status(404).json({ message: "User not found" });
    }

    fs.writeFile(filePath, JSON.stringify(filtered, null, 2), () => {
      res.status(200).json({ message: "User deleted" });
    });
  });
});

//  4
app.get("/user/getByName", (req, res) => {
  const { name } = req.query;

  fs.readFile(filePath, "utf-8", (err, data) => {
    if (err) return res.status(500).json({ message: "Error" });

    const users = JSON.parse(data);
    const user = users.find((u) => u.name === name);

    if (!user) return res.status(404).json({ message: "User not found" });

    res.status(200).json(user);
  });
});

//5
app.get("/user", (req, res) => {
  fs.readFile(filePath, "utf-8", (err, data) => {
    if (err) return res.status(500).json({ message: "Error" });
    res.status(200).json(JSON.parse(data));
  });
});

//6
app.get("/user/filter", (req, res) => {
  const minAge = Number(req.query.minAge);

  fs.readFile(filePath, "utf-8", (err, data) => {
    if (err) return res.status(500).json({ message: "Error" });

    const users = JSON.parse(data);
    const result = users.filter((u) => u.age >= minAge);

    res.status(200).json(result);
  });
});

//  7
app.get("/user/:id", (req, res) => {
  const id = Number(req.params.id);

  fs.readFile(filePath, "utf-8", (err, data) => {
    if (err) return res.status(500).json({ message: "Error" });

    const users = JSON.parse(data);
    const user = users.find((u) => u.id === id);

    if (!user) return res.status(404).json({ message: "User not found" });

    res.status(200).json(user);
  });
});

app.listen(port, () => {
  console.log("Server running on port " + port);
});
