"use strict";

// DOM Elements
const carousel = document.querySelector(".carousel-container");
const sectionCategoryHeader = document.querySelector(".category-section h2");
const difficulty = document.querySelector(".difficulty-section");
const sectionDifficultyHeader = document.querySelector(
  ".difficulty-section h2",
);
const type = document.querySelector(".type-section");
const sectionTypeHeader = document.querySelector(".type-section h2");
const startBtn = document.querySelector(".start-btn");
const amountInput = document.getElementById("amount");

const setupScreen = document.querySelector(".app");
const quizScreen = document.querySelector(".quizz-app");
const restartScreen = document.querySelector(".restart-app");

const startGameUI = function () {
  setupScreen.classList.add("hidden");
  restartScreen.classList.add("hidden");
  quizScreen.classList.remove("hidden");
};

const showRestartUI = function () {
  setupScreen.classList.add("hidden");
  quizScreen.classList.add("hidden");
  restartScreen.classList.remove("hidden");
};

const resetGameUI = function () {
  quizScreen.classList.add("hidden");
  restartScreen.classList.add("hidden");
  setupScreen.classList.remove("hidden");
};

async function getCategories() {
  const response = await fetch(`https://opentdb.com/api_category.php`);

  if (!response.ok) throw new Error(`Couldn't fetch categories`);

  const data = await response.json();

  renderCategory(data.trivia_categories);
}

// 1 din app
getCategories();

// Render Categories

const createCategoryHtml = function (data) {
  if (!data) throw new Error(`No data in createCategoryHtml function`);

  const categoryName = data.name.includes(":")
    ? data.name.split(":")[1].trim()
    : data.name;

  return `
  <button class="category-btn" data-id="${data.id}">${categoryName}</button>
  `;
};

const renderCategory = function (categories) {
  categories.forEach((category) => {
    const htmlString = createCategoryHtml(category);
    carousel.insertAdjacentHTML("beforeend", htmlString);
  });
};

// Input Event Listeners
amountInput.addEventListener("input", function (e) {
  quizSettings.amount = amountInput.value || null;
  updateStartBtn();
});

// Carrousel Event Listeners

carousel.addEventListener("wheel", (e) => {
  // oprește scroll-ul vertical al paginii
  e.preventDefault();

  // transformă scroll vertical în orizontal
  carousel.scrollLeft += e.deltaY;
});

let isDown = false;
let startX;
let scrollLeft;

carousel.addEventListener("mousedown", (e) => {
  isDown = true;
  carousel.classList.add("dragging");

  startX = e.pageX - carousel.offsetLeft;
  scrollLeft = carousel.scrollLeft;
});

carousel.addEventListener("mouseleave", () => {
  isDown = false;
  carousel.classList.remove("dragging");
});

carousel.addEventListener("mouseup", () => {
  isDown = false;
  carousel.classList.remove("dragging");
});

carousel.addEventListener("mousemove", (e) => {
  if (!isDown) return;

  e.preventDefault();

  const x = e.pageX - carousel.offsetLeft;
  const walk = (x - startX) * 2.5; // viteza scroll-ului

  carousel.scrollLeft = scrollLeft - walk;
});

carousel.addEventListener("click", function (e) {
  const btn = e.target.closest(".category-btn");
  if (!btn) return;

  // Remove active from all
  document
    .querySelectorAll(".category-btn")
    .forEach((el) => el.classList.remove("active"));

  // Add active to current
  btn.classList.add("active");

  // Add Data to quizSettings
  quizSettings.category = btn.dataset.id;
  updateStartBtn();

  // Change Category Name
  sectionCategoryHeader.textContent = `Category: ${btn.textContent}`;
});

// Difficulty Event Listners

difficulty.addEventListener("click", function (e) {
  const btn = e.target.closest(".option");

  if (!btn) return;

  // Remove active from other buttons
  document
    .querySelectorAll(".difficulty-btn")
    .forEach((el) => el.classList.remove("active"));

  btn.classList.add("active");

  // Add Data to quizSettings
  quizSettings.difficulty = btn.dataset.value;
  updateStartBtn();

  // Change Category Name
  sectionDifficultyHeader.textContent = ` Difficulty: ${btn.textContent}`;
});

// Type Event Listeners

type.addEventListener("click", function (e) {
  const btn = e.target.closest(".option");

  if (!btn) return;

  // Remove active from other buttons
  document
    .querySelectorAll(".type-btn")
    .forEach((el) => el.classList.remove("active"));

  btn.classList.add("active");

  // Add Data to quizSettings
  quizSettings.type = btn.dataset.value;
  updateStartBtn();

  // Change Category Name
  sectionTypeHeader.textContent = ` Type: ${btn.textContent}`;
});

// Prepare Settings to Start game
const quizSettings = {
  amount: null,
  category: null,
  difficulty: null,
  type: null,
};

startBtn.disabled = true;

const updateStartBtn = function () {
  const isValid =
    quizSettings.amount &&
    quizSettings.category &&
    quizSettings.difficulty &&
    quizSettings.type;

  startBtn.disabled = !isValid;
};

// Hide UI + Create UI for questions

// Logic for when game starts
const gameState = {
  questions: [],
  currentIndex: 0,
  currentQuestion: null,
  currentAnswer: null,
  score: 0,
};

const apiURL = "https://opentdb.com/api.php";

async function getQuestions(quizSettings) {
  const settingsURL = new URLSearchParams(quizSettings).toString();

  const response = await fetch(`${apiURL}?${settingsURL}`);

  if (!response.ok) throw new Error("Network error");

  const data = await response.json();

  return data.results;
}

startBtn.addEventListener("click", async function () {
  try {
    gameState.questions = await getQuestions(quizSettings);

    gameState.currentIndex = 0;

    gameState.currentQuestion = gameState.questions[gameState.currentIndex];

    startGameUI();

    renderGame(gameState.currentQuestion);
  } catch (err) {
    alert("Couldn't fetch questions");
    console.error(err);
  }
});

// Submit button logic
const submitBtn = document.querySelector(".submit-btn");

submitBtn.disabled = true;

const updateSubmitBtn = function () {
  submitBtn.disabled = !document.querySelector(".answer-btn.btn-active");
};

const randomizeAnswers = function (obj) {
  // Create answers Array with all answers options
  const answersArray = [obj.correct_answer];
  obj.incorrect_answers.forEach((ans) => answersArray.push(ans));

  // Randomize current answer options array
  for (let i = answersArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [answersArray[i], answersArray[j]] = [answersArray[j], answersArray[i]];
  }

  return answersArray;
};

const answersSection = document.querySelector(".answers-section");

const renderAnswerOptions = function (question) {
  const answers = randomizeAnswers(question);

  answersSection.innerHTML = "";

  answers.forEach((answer) => {
    const button = document.createElement("button");

    button.classList.add("answer-btn");
    button.dataset.answer = answer;
    button.textContent = answer;

    answersSection.append(button);
  });
};

// Render Game
const renderGame = function (question) {
  const questionHeader = document.querySelector(".question");

  questionHeader.textContent = question.question;

  renderAnswerOptions(question);

  gameState.currentAnswer = null;

  updateSubmitBtn();
};

// Select Answer
answersSection.addEventListener("click", function (e) {
  const answerBtn = e.target.closest(".answer-btn");

  if (!answerBtn) return;

  document
    .querySelectorAll(".answer-btn")
    .forEach((btn) => btn.classList.remove("btn-active"));

  answerBtn.classList.add("btn-active");

  gameState.currentAnswer = answerBtn.dataset.answer;

  updateSubmitBtn();
});

const correctAnswer = (answer, question) => answer === question.correct_answer;

// Submit Answer and check if true
submitBtn.addEventListener("click", function () {
  nextBtn.classList.remove("hidden");
  submitBtn.classList.add("hidden");

  const isCorrect = correctAnswer(
    gameState.currentAnswer,
    gameState.currentQuestion,
  );

  if (isCorrect) {
    gameState.score++;

    document.getElementById("score").textContent = gameState.score;
  } else {
    document.querySelector(".btn-active")?.classList.add("wrong-guess");
  }

  const correctButton = [...document.querySelectorAll(".answer-btn")].find(
    (btn) => btn.dataset.answer === gameState.currentQuestion.correct_answer,
  );

  correctButton?.classList.add("right-guess");
});

// Score Calculation + show
const showResults = function () {
  const finalScoreEl = document.querySelector(".final-score");
  const percentEl = document.querySelector(".procent");

  const total = gameState.questions.length;
  const score = gameState.score;

  const percent = Math.round((score / total) * 100);

  finalScoreEl.textContent = `Your Final Score is ${score} / ${total}`;
  percentEl.textContent = `${percent}%`;
};

const resetGame = function () {
  // reset quiz settings
  quizSettings.amount = null;
  quizSettings.category = null;
  quizSettings.difficulty = null;
  quizSettings.type = null;

  // reset game state
  gameState.questions = [];
  gameState.currentIndex = 0;
  gameState.currentQuestion = null;
  gameState.currentAnswer = null;
  gameState.score = 0;

  // RESET UI
  // Reset Input
  amountInput.value = "";

  // Remove .active class
  document
    .querySelectorAll(".active")
    .forEach((el) => el.classList.remove("active"));

  // Reset Score & Round
  document.getElementById("score").textContent = "0";
  document.getElementById("round").textContent = "1";

  // Reset main menu Headers
  sectionCategoryHeader.textContent = "Select Category";
  sectionDifficultyHeader.textContent = "Select Difficulty";
  sectionTypeHeader.textContent = "Select Type";

  startBtn.disabled = true;
};

const restartBtn = document.getElementById("restart");
restartBtn.addEventListener("click", function (e) {
  resetGame();
  resetGameUI();
});

const nextBtn = document.querySelector(".next-btn");

nextBtn.addEventListener("click", function () {
  gameState.currentIndex++;

  if (gameState.currentIndex >= gameState.questions.length) {
    // Show Final Score UI & Restart
    showRestartUI();
    showResults();
    return;
  }

  gameState.currentQuestion = gameState.questions[gameState.currentIndex];

  renderGame(gameState.currentQuestion);

  document.getElementById("round").textContent = gameState.currentIndex + 1;

  nextBtn.classList.add("hidden");
  submitBtn.classList.remove("hidden");
});
