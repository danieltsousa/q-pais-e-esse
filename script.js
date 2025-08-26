const countries = [
    { name: 'Brasil', flag: 'Brasil.png', map: 'br-map.avif' },
    { name: 'Marrocos', flag: 'Marrocos.png', map: 'mar-map.jpg' },
    { name: 'Chile', flag: 'chile.png', map: 'cl-map.png' },
    { name: 'Austrália', flag: 'australia.png', map: 'au-map.png' },
    { name: 'China', flag: 'china.svg', map: 'ch-map.avif' },
    { name: 'França', flag: 'franca.png', map: 'f-map.jpg' },
    { name: 'Slovênia', flag: 'slovenia.svg', map: 'sl-map.jpg' },
    { name: 'México', flag: 'Mexico.png', map: 'm-map.jpg' },
    { name: 'África do Sul', flag: 'Africa-do-sul.svg', map: 'af-map.jpg' },
    { name: 'Ucrânia', flag: 'ucrania.png', map: 'uc-map.jpg' },
];

let score = 0;
let time = 0;
let timer;
let gameTimeout; 
const GAME_DURATION = 180;
let questions = []; 
let userRanking = [];
let username = 'Anônimo'; 

// Elementos do DOM
const usernameInput = document.getElementById('username'); 
const startBtn = document.getElementById('start-btn');
const gameContainer = document.getElementById('game-container');
const rankingContainer = document.getElementById('ranking-container');
const scoreSpan = document.getElementById('score');
const timeSpan = document.getElementById('time');
const flagImage = document.getElementById('flag-image');
const mapImage = document.getElementById('map-image');
const optionsContainer = document.getElementById('options-container');
const resultMessage = document.getElementById('result-message');
const rankingList = document.getElementById('ranking-list');

// --- Novas funções e adaptações para localStorage ---

// Função para carregar o ranking do localStorage ao iniciar a página
function loadRanking() {
    const savedRanking = localStorage.getItem('ranking');
    if (savedRanking) {
        userRanking = JSON.parse(savedRanking);
    }
    // Mostra o ranking inicial, se houver dados
    showRanking();
}

// Inicia o jogo
startBtn.addEventListener('click', () => {
    // Captura o nome de usuário digitado
    const enteredUsername = usernameInput.value.trim();
    if (enteredUsername) {
        username = enteredUsername;
    }
    // Agora o jogo pode ser iniciado
    startGame();
});

// --- Fim das novas funções e adaptações para localStorage ---

function startGame() {
    document.querySelector('.user-info').classList.add('hidden');
    rankingContainer.classList.add('hidden');
    gameContainer.classList.remove('hidden');

    score = 0;
    time = 0;
    
    questions = generateQuestions();

    scoreSpan.textContent = score;
    timeSpan.textContent = formatTime(time);
    startTimer();
    nextQuestion();

    gameTimeout = setTimeout(() => {
        endGame(true);
    }, GAME_DURATION * 1000);
}

function startTimer() {
    timer = setInterval(() => {
        time++;
        timeSpan.textContent = formatTime(time);
    }, 1000);
}

function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
}

function generateQuestions() {
    const questionList = [];
    countries.forEach(country => {
        questionList.push({ country: country.name, image: country.flag, type: 'flag' });
        questionList.push({ country: country.name, image: country.map, type: 'map' });
    });
    return shuffleArray(questionList);
}

function nextQuestion() {
    resultMessage.textContent = '';
    optionsContainer.innerHTML = '';
    
    const currentQuestion = questions.shift();

    if (!currentQuestion) {
        endGame();
        return;
    }

    if (currentQuestion.type === 'flag') {
        flagImage.src = `imagens/${currentQuestion.image}`;
        flagImage.classList.remove('hidden');
        mapImage.classList.add('hidden');
    } else {
        mapImage.src = `imagens/${currentQuestion.image}`;
        mapImage.classList.remove('hidden');
        flagImage.classList.add('hidden');
    }

    const options = generateOptions(currentQuestion.country);
    options.forEach(option => {
        const button = document.createElement('button');
        button.textContent = option;
        button.addEventListener('click', () => checkAnswer(option, currentQuestion.country));
        optionsContainer.appendChild(button);
    });
}

function generateOptions(correctAnswer) {
    let options = [correctAnswer];
    while (options.length < 4) {
        const randomCountry = countries[Math.floor(Math.random() * countries.length)];
        if (!options.includes(randomCountry.name)) {
            options.push(randomCountry.name);
        }
    }
    return shuffleArray(options);
}

function checkAnswer(selectedAnswer, correctAnswer) {
    const buttons = optionsContainer.querySelectorAll('button');
    buttons.forEach(button => {
        button.disabled = true;
        if (button.textContent === correctAnswer) {
            button.classList.add('correct');
        } else if (button.textContent === selectedAnswer) {
            button.classList.add('incorrect');
        }
    });

    if (selectedAnswer === correctAnswer) {
        score++;
        scoreSpan.textContent = score;
        resultMessage.textContent = 'Parabéns! Resposta correta.';
    } else {
        resultMessage.textContent = 'Ops! Resposta incorreta.';
    }

    setTimeout(() => {
        if (questions.length > 0) {
            nextQuestion();
        } else {
            endGame();
        }
    }, 1500);
}

function endGame(timeUp = false) {
    clearInterval(timer);
    clearTimeout(gameTimeout);
    
    let message = `Fim de Jogo! Sua pontuação: ${score} em ${formatTime(time)}.`;
    if (timeUp) {
        message = `Tempo esgotado! Sua pontuação final: ${score} em ${formatTime(time)}.`;
    }

    resultMessage.textContent = message;
    saveRanking();
    showRanking();
}

function saveRanking() {
    userRanking.push({ name: username, score: score, time: time });
    userRanking.sort((a, b) => {
        if (b.score !== a.score) {
            return b.score - a.score;
        }
        return a.time - b.time;
    });

    if (userRanking.length > 10) {
        userRanking = userRanking.slice(0, 10);
    }

    // Salva o ranking atualizado no localStorage
    localStorage.setItem('ranking', JSON.stringify(userRanking));
}

function showRanking() {
    gameContainer.classList.add('hidden');
    rankingContainer.classList.remove('hidden');
    rankingList.innerHTML = '';

    // Se o ranking estiver vazio e o usuário não jogou ainda
    if (userRanking.length === 0) {
        rankingList.innerHTML = '<li>Nenhum ranking salvo. Jogue uma partida para começar!</li>';
    } else {
        userRanking.forEach((rank, index) => {
            const listItem = document.createElement('li');
            listItem.innerHTML = `
                <span>${index + 1}. ${rank.name}</span>
                <span>Pontos: ${rank.score}</span>
                <span>Tempo: ${formatTime(rank.time)}</span>
            `;
            rankingList.appendChild(listItem);
        });
    }

    const restartButton = document.createElement('button');
    restartButton.textContent = 'Jogar Novamente';
    restartButton.addEventListener('click', () => {
        window.location.reload(); 
    });
    rankingContainer.appendChild(restartButton);
}

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// Chama a função para carregar o ranking quando a página é carregada
loadRanking();