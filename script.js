class Game {
    constructor() {
        try {
            this.board = Array(9).fill(0);
            this.currentPlayer = 1;
            this.gameOver = false;
            this.cells = document.querySelectorAll('.cell');
            this.status = document.getElementById('status');
            this.resetButton = document.getElementById('reset');
            this.difficultySelect = document.getElementById('difficulty');
            this.gameModeSelect = document.getElementById('game-mode');
            this.player1Score = document.getElementById('player1-score');
            this.player2Score = document.getElementById('player2-score');
            this.trainButton = document.getElementById('train');
            this.trainingStatus = document.getElementById('training-status');
            this.trainingProgress = document.querySelector('.progress');
            this.scores = { player1: 0, player2: 0 };
            this.winningPattern = null;
            this.trainingInterval = null;
            
            // Validate all required elements exist
            if (!this.cells || this.cells.length !== 9 || 
                !this.status || !this.resetButton || !this.difficultySelect || 
                !this.gameModeSelect || !this.player1Score || !this.player2Score || 
                !this.trainButton || !this.trainingStatus || !this.trainingProgress) {
                throw new Error('Required DOM elements missing');
            }
            
            this.initializeEventListeners();
            this.startNewGame();
        } catch (error) {
            console.error('Game initialization failed:', error);
            this.showError('Game initialization failed. Please refresh the page.');
            if (this.status) {
                this.status.textContent = 'Game initialization failed. Please refresh the page.';
                this.status.style.color = 'red';
            }
        }
    }

    showError(message, isFatal = false) {
        try {
            if (this.status) {
                this.status.textContent = message;
                this.status.style.color = 'red';
            }
            if (isFatal) {
                // Disable all interactive elements
                this.cells.forEach(cell => cell.style.pointerEvents = 'none');
                if (this.resetButton) this.resetButton.disabled = true;
                if (this.trainButton) this.trainButton.disabled = true;
            }
        } catch (error) {
            console.error('Error displaying error message:', error);
        }
    }

    initializeEventListeners() {
        try {
            this.cells.forEach(cell => {
                cell.addEventListener('click', () => this.handleCellClick(cell));
            });
            
            this.resetButton.addEventListener('click', () => this.handleReset());
            this.difficultySelect.addEventListener('change', () => this.handleDifficultyChange());
            this.gameModeSelect.addEventListener('change', () => this.handleGameModeChange());
            this.trainButton.addEventListener('click', () => this.handleTraining());
        } catch (error) {
            console.error('Error initializing event listeners:', error);
            this.showError('Failed to initialize controls', true);
        }
    }

    handleCellClick(cell) {
        try {
            const index = parseInt(cell.dataset.index);
            if (isNaN(index)) {
                throw new Error('Invalid cell index');
            }
            this.makeMove(index);
        } catch (error) {
            console.error('Cell click error:', error);
            this.showError('Invalid move attempt');
        }
    }

    handleReset() {
        try {
            this.startNewGame();
        } catch (error) {
            console.error('Reset error:', error);
            this.showError('Failed to reset game');
        }
    }

    handleDifficultyChange() {
        try {
            this.changeDifficulty();
        } catch (error) {
            console.error('Difficulty change error:', error);
            this.showError('Failed to change difficulty');
        }
    }

    handleGameModeChange() {
        try {
            this.changeGameMode();
        } catch (error) {
            console.error('Game mode change error:', error);
            this.showError('Failed to change game mode');
        }
    }

    handleTraining() {
        try {
            this.startTraining();
        } catch (error) {
            console.error('Training error:', error);
            this.showError('Failed to start training');
        }
    }

    async startTraining() {
        try {
            this.trainButton.disabled = true;
            this.trainingStatus.textContent = 'Training: Starting...';
            
            const response = await fetch('http://localhost:5000/train', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                }
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Server error: ${response.status} - ${errorText}`);
            }

            this.trainingStatus.textContent = 'Training: In progress...';
            this.startTrainingProgressCheck();
        } catch (error) {
            console.error('Training start failed:', error);
            this.trainingStatus.textContent = 'Training: Failed to start';
            this.trainButton.disabled = false;
            this.showError(`Training failed: ${error.message}`);
        }
    }

    async checkTrainingProgress() {
        try {
            const response = await fetch('http://localhost:5000/training_status');
            
            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Server error: ${response.status} - ${errorText}`);
            }

            const data = await response.json();
            
            if (typeof data.progress !== 'number') {
                throw new Error('Invalid progress data received');
            }
            
            this.trainingProgress.style.width = `${data.progress}%`;
            
            if (data.progress >= 100) {
                this.trainingStatus.textContent = 'Training: Complete!';
                this.trainButton.disabled = false;
                clearInterval(this.trainingInterval);
            } else {
                this.trainingStatus.textContent = `Training: ${data.progress}% complete`;
            }
        } catch (error) {
            console.error('Training progress check failed:', error);
            this.trainingStatus.textContent = 'Training: Error checking progress';
            this.trainButton.disabled = false;
            clearInterval(this.trainingInterval);
            this.showError(`Training progress check failed: ${error.message}`);
        }
    }

    startTrainingProgressCheck() {
        try {
            if (this.trainingInterval) {
                clearInterval(this.trainingInterval);
            }
            this.trainingInterval = setInterval(() => this.checkTrainingProgress(), 500);
        } catch (error) {
            console.error('Failed to start training progress check:', error);
            this.showError('Failed to monitor training progress');
        }
    }

    updateScores() {
        try {
            this.player1Score.textContent = `Player 1 (X): ${this.scores.player1}`;
            this.player2Score.textContent = `Player 2 (O): ${this.scores.player2}`;
        } catch (error) {
            console.error('Score update failed:', error);
        }
    }

    changeGameMode() {
        try {
            this.startNewGame();
            const mode = this.gameModeSelect.value;
            if (mode !== 'ai' && mode !== 'human') {
                throw new Error('Invalid game mode selected');
            }
            this.status.textContent = mode === 'ai' ? "Your turn (X)" : "Player 1's turn (X)";
            this.status.style.color = '';
        } catch (error) {
            console.error('Game mode change failed:', error);
            this.showError('Invalid game mode');
        }
    }

    async changeDifficulty() {
        try {
            const difficulty = this.difficultySelect.value;
            if (!['easy', 'medium', 'hard'].includes(difficulty)) {
                throw new Error('Invalid difficulty level');
            }

            const response = await fetch('http://localhost:5000/set_difficulty', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ difficulty })
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Server error: ${response.status} - ${errorText}`);
            }

            this.status.textContent = `Difficulty set to ${difficulty}`;
            this.status.style.color = 'green';
            
            setTimeout(() => {
                if (!this.gameOver) {
                    this.status.textContent = this.gameModeSelect.value === 'ai' 
                        ? "Your turn (X)" 
                        : "Player 1's turn (X)";
                    this.status.style.color = '';
                }
            }, 2000);
        } catch (error) {
            console.error('Difficulty change failed:', error);
            this.showError(`Failed to set difficulty: ${error.message}`);
        }
    }

    highlightWinningCells(pattern) {
        try {
            if (!Array.isArray(pattern) || pattern.length !== 3) {
                throw new Error('Invalid winning pattern');
            }
            
            pattern.forEach(index => {
                if (index < 0 || index > 8 || !this.cells[index]) {
                    throw new Error('Invalid cell index in winning pattern');
                }
                this.cells[index].classList.add('winning');
            });
        } catch (error) {
            console.error('Failed to highlight winning cells:', error);
        }
    }

    async makeMove(index) {
        try {
            if (this.gameOver) {
                throw new Error('Game is already over');
            }
            
            if (index < 0 || index > 8 || this.board[index] !== 0) {
                throw new Error('Invalid move');
            }

            // Human vs Human mode turn check
            if (this.gameModeSelect.value === 'human') {
                const movesCount = this.board.filter(x => x !== 0).length;
                if ((this.currentPlayer === 1 && movesCount % 2 !== 0) ||
                    (this.currentPlayer === 2 && movesCount % 2 === 0)) {
                    throw new Error('Not your turn');
                }
            }

            this.board[index] = this.currentPlayer;
            this.cells[index].textContent = this.currentPlayer === 1 ? 'X' : 'O';
            this.cells[index].classList.add(this.currentPlayer === 1 ? 'x' : 'o');

            const winner = this.checkWinner();
            if (winner) {
                const winnerText = this.currentPlayer === 1 
                    ? 'Player 1' 
                    : (this.gameModeSelect.value === 'ai' ? 'AI' : 'Player 2');
                this.endGame(`${winnerText} wins!`);
                
                if (this.currentPlayer === 1) {
                    this.scores.player1++;
                } else {
                    this.scores.player2++;
                }
                this.updateScores();
                
                if (this.winningPattern) {
                    this.highlightWinningCells(this.winningPattern);
                }
                
                setTimeout(() => this.startNewGame(), 2000);
                return;
            }

            if (this.isBoardFull()) {
                this.endGame('Draw!');
                setTimeout(() => this.startNewGame(), 2000);
                return;
            }

            this.currentPlayer = this.currentPlayer === 1 ? 2 : 1;
            
            if (this.gameModeSelect.value === 'ai' && this.currentPlayer === 2) {
                this.status.textContent = "AI's turn (O)";
                await this.makeAIMove();
            } else {
                this.status.textContent = `Player ${this.currentPlayer}'s turn (${this.currentPlayer === 1 ? 'X' : 'O'})`;
            }
        } catch (error) {
            console.error('Move failed:', error);
            this.showError(error.message);
        }
    }

    async makeAIMove() {
        try {
            const response = await fetch('http://localhost:5000/ai_move', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    board: this.board
                })
            });
            
            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Server error: ${response.status} - ${errorText}`);
            }
            
            const data = await response.json();
            
            if (data.error) {
                throw new Error(data.error);
            }
            
            if (typeof data.move !== 'number' || data.move < 0 || data.move > 8) {
                throw new Error('Invalid AI move received');
            }
            
            if (this.board[data.move] !== 0) {
                throw new Error('AI attempted invalid move');
            }
            
            this.board[data.move] = 2;
            this.cells[data.move].textContent = 'O';
            this.cells[data.move].classList.add('o');

            const winner = this.checkWinner();
            if (winner) {
                this.endGame('AI wins!');
                this.scores.player2++;
                this.updateScores();
                
                if (this.winningPattern) {
                    this.highlightWinningCells(this.winningPattern);
                }
                
                setTimeout(() => this.startNewGame(), 2000);
                return;
            }

            if (this.isBoardFull()) {
                this.endGame('Draw!');
                setTimeout(() => this.startNewGame(), 2000);
                return;
            }

            this.currentPlayer = 1;
            this.status.textContent = "Your turn (X)";
        } catch (error) {
            console.error('AI move failed:', error);
            this.showError(`AI move failed: ${error.message}`);
            this.gameOver = true;
        }
    }

    checkWinner() {
        try {
            const winPatterns = [
                [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
                [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
                [0, 4, 8], [2, 4, 6] // diagonals
            ];

            for (const pattern of winPatterns) {
                const [a, b, c] = pattern;
                if (this.board[a] !== 0 && 
                    this.board[a] === this.board[b] && 
                    this.board[a] === this.board[c]) {
                    this.winningPattern = pattern;
                    return this.board[a];
                }
            }
            this.winningPattern = null;
            return 0;
        } catch (error) {
            console.error('Winner check failed:', error);
            return 0;
        }
    }

    isBoardFull() {
        try {
            return !this.board.includes(0);
        } catch (error) {
            console.error('Board full check failed:', error);
            return true; // Assume board is full if check fails
        }
    }

    endGame(message) {
        try {
            this.gameOver = true;
            this.status.textContent = message;
            this.status.style.color = 'green';
        } catch (error) {
            console.error('Game end failed:', error);
        }
    }

    startNewGame() {
        try {
            this.board = Array(9).fill(0);
            this.currentPlayer = 1;
            this.gameOver = false;
            this.winningPattern = null;
            
            this.cells.forEach(cell => {
                cell.textContent = '';
                cell.classList.remove('x', 'o', 'winning');
            });
            
            const mode = this.gameModeSelect.value;
            this.status.textContent = mode === 'ai' 
                ? "Your turn (X)" 
                : "Player 1's turn (X)";
            this.status.style.color = '';
        } catch (error) {
            console.error('New game start failed:', error);
            this.showError('Failed to start new game', true);
        }
    }
}

// Initialize the game when the page loads
window.addEventListener('load', () => {
    try {
        new Game();
    } catch (error) {
        console.error('Fatal error during game initialization:', error);
        const status = document.getElementById('status');
        if (status) {
            status.textContent = 'Fatal error: Failed to start game. Please refresh the page.';
            status.style.color = 'red';
        }
    }
});