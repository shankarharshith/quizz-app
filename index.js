// query selectors
const questionparent = document.querySelector(".question_container");
const optionparent = document.querySelector(".options_container");
const nextbutton = document.querySelector(".next");
const quizcategory = document.querySelector(".quizz-category");
const qnscount = document.querySelector(".qns-count");
const currscore = document.querySelector(".curr-score");

let quizzes = [];
let currquestionindex = 0;
let score = 0;
let answered = false; // prevents multi-clicks

const url = "https://opentdb.com/api.php?amount=10&category=15&difficulty=medium&type=multiple";

// helper: decode HTML entities from API (e.g. &quot; &amp;)
function decodeHTML(html) {
  const txt = document.createElement("textarea");
  txt.innerHTML = html;
  return txt.value;
}

// helper: Fisher–Yates shuffle (better than sort(() => ...))
function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

// get data from API using axios
const getData = async () => {
  try {
    const { data: { results } } = await axios.get(url);
    return results || [];
  } catch (err) {
    // avoid console.log of answers; just show error note for debugging
    alert("Failed to load quiz data. Try reloading the page.");
    return [];
  }
};

// load quizzes and start
const initQuiz = async () => {
  quizzes = await getData();
  if (!quizzes.length) return;
  currquestionindex = 0;
  score = 0;
  currscore.innerText = `score: ${score}`;
  createQuestionAndOptions(currquestionindex);
};

async function createQuestionAndOptions(index) {
  // safety: index bounds
  if (!quizzes.length || index < 0 || index >= quizzes.length) return;

  // reset state
  answered = false;
  questionparent.innerHTML = "";
  optionparent.innerHTML = "";

  const q = quizzes[index];

  quizcategory.innerText = decodeHTML(q.category || "");
  qnscount.innerText = `Q ${index + 1}/${quizzes.length}`;

  // question element
  const questionele = document.createElement("p");
  questionele.innerText = decodeHTML(q.question);
  questionparent.appendChild(questionele);

  // build options and shuffle
  const options = shuffle([
    q.correct_answer,
    ...q.incorrect_answers
  ]).map(opt => decodeHTML(opt));

  for (let option of options) {
    const optionbutton = document.createElement("button");
    optionbutton.setAttribute("name", option); // optional
    optionbutton.dataset.option = option; // safe to read
    optionbutton.classList.add("button");
    optionbutton.innerText = option;
    // accessibility
    optionbutton.type = "button";
    optionparent.appendChild(optionbutton);
  }

  // disable next until user answers (optional)
  nextbutton.disabled = false; // let user go next after seeing result
}

function disableOptions() {
  document.querySelectorAll(".button").forEach((button) => {
    button.disabled = true;
  });
}

function revealCorrect() {
  const correctAns = decodeHTML(quizzes[currquestionindex].correct_answer);
  document.querySelectorAll(".button").forEach(btn => {
    if (btn.dataset.option === correctAns) {
      btn.classList.add("correct");
    }
  });
}

// click handler for options (event delegation)
optionparent.addEventListener("click", (e) => {
  const target = e.target;
  if (!target.matches(".button")) return;
  if (answered) return; // prevent multiple clicks

  const selected = target.dataset.option;
  const correct = decodeHTML(quizzes[currquestionindex].correct_answer);

  answered = true;

  if (selected === correct) {
    target.classList.add("correct");
    score++;
    currscore.innerText = `score: ${score}`;
  } else {
    target.classList.add("incorrect");
    // mark correct one so user can see correct answer
    revealCorrect();
  }

  disableOptions();
});

// next button behavior
nextbutton.addEventListener("click", () => {
  // if last question -> show final screen
  if (currquestionindex >= quizzes.length - 1) {
    // show final score / UI update
    questionparent.innerHTML = `<h2>Quiz finished</h2><p>Your score: ${score}/${quizzes.length}</p>`;
    optionparent.innerHTML = ""; // clear options
    nextbutton.disabled = true;
    return;
  }

  currquestionindex++;
  createQuestionAndOptions(currquestionindex);
});

// start the quiz
initQuiz();
