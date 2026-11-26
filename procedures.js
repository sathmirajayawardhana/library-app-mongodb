function getAvailableBooks() {
  return db.books.find({ availableCopies: { $gt: 0 } }).toArray();
}

function getBooksByAuthor(authorName) {
  return db.books.find({ author: authorName }).toArray();
}