const axios = require("axios");
const express = require("express");
const router = express.Router();
const books = require("./booksdb.js");
const regd_users = require("./auth_users.js");

const doesExist = regd_users.isValid;
const users = regd_users.users;
const loggedInUsers = regd_users.loggedInUsers;

const getBaseUrl = (req) => `${req.protocol}://${req.get("host")}`;

const fetchAllBooksWithPromise = (req) => {
  return axios
    .get(`${getBaseUrl(req)}/`)
    .then((response) => response.data.books);
};

const fetchAllBooksWithAsync = async (req) => {
  const response = await axios.get(`${getBaseUrl(req)}/`);
  return response.data.books;
};

// Sign in as Customer
// router.post("/",(req,res)=>{
//     users.push({"firstName":req.query.firstName,"lastName":req.query.lastName,"ph_no":req.query.ph_no,"email":req.query.email});
//     res.send("The user /n" + (req.query.firstName) + (req.query.lastName) + "has been added!")
// });

// SignUp as Customer
router.post("/register", (req, res) => {
  const username = req.body.username;
  const password = req.body.password;

  if (!username || !password) {
    return res.status(400).json({ message: "Missing username or password" });
  } else if (doesExist(username)) {
    return res.status(409).json({ message: "User already exists." });
  } else {
    users.push({ username: username, password: password });
    return res
      .status(200)
      .json({ message: "User successfully registered.  Please login." });
  }
});

// Debug route: list all registered usernames
router.get("/users", (req, res) => {
  res.status(200).json({
    users: users.map((user) => user.username),
  });
});

// Debug route: list usernames that have logged in
router.get("/logged-in-users", (req, res) => {
  res.status(200).json({
    users: Array.from(loggedInUsers),
  });
});

// Get the book list available in the shop
router.get("/", function (req, res) {
  try {
    res.status(200).json({ books });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get book details based on ISBN using promise callbacks with Axios
router.get("/isbn/:isbn", function (req, res) {
  const isbn = req.params.isbn;

  fetchAllBooksWithPromise(req)
    .then((allBooks) => {
      if (!allBooks[isbn]) {
        return res.status(404).json({ message: "Book not found" });
      }

      return res.status(200).json(allBooks[isbn]);
    })
    .catch((error) => {
      res.status(500).json({ message: error.message });
    });
});

// Get book details based on author using async/await with Axios
router.get("/author/:author", async function (req, res) {
  try {
    const author = req.params.author;
    const allBooks = await fetchAllBooksWithAsync(req);
    const filteredData = Object.values(allBooks).filter(
      (book) => book.author.toLowerCase() === author.toLowerCase()
    );

    res.status(200).json(filteredData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all books based on title using promise callbacks with Axios
router.get("/title/:title", function (req, res) {
  const title = req.params.title;

  fetchAllBooksWithPromise(req)
    .then((allBooks) => {
      const filteredData = Object.values(allBooks).filter(
        (book) => book.title.toLowerCase() === title.toLowerCase()
      );

      return res.status(200).json(filteredData);
    })
    .catch((error) => {
      res.status(500).json({ message: error.message });
    });
});

// Get book review using async/await with Axios
router.get("/review/:isbn", async function (req, res) {
  try {
    const isbn = req.params.isbn;
    const allBooks = await fetchAllBooksWithAsync(req);

    if (!allBooks[isbn]) {
      return res.status(404).json({ message: "Book not found" });
    }

    res.status(200).json(allBooks[isbn].reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
