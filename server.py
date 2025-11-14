from flask import Flask, request, jsonify
from flask_cors import CORS
import random
import os
import logging
import traceback
from datetime import datetime

# Configure logging
if not os.path.exists('logs'):
    os.makedirs('logs')

log_filename = f'logs/server_{datetime.now().strftime("%Y%m%d_%H%M%S")}.log'
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler(log_filename),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

class TicTacToeAI:
    def __init__(self):
        self.difficulty = 'hard'
        self.training_progress = 0
        self.is_training = False

    def get_available_moves(self, board):
        return [i for i, cell in enumerate(board) if cell == 0]

    def make_random_move(self, board):
        available_moves = self.get_available_moves(board)
        return random.choice(available_moves)

    def make_smart_move(self, board, player):
        # Check for winning move
        available_moves = self.get_available_moves(board)
        for move in available_moves:
            temp_board = board.copy()
            temp_board[move] = player
            if self.check_winner(temp_board) == player:
                return move

        # Check for opponent's winning move and block it
        opponent = 1 if player == 2 else 2
        for move in available_moves:
            temp_board = board.copy()
            temp_board[move] = opponent
            if self.check_winner(temp_board) == opponent:
                return move

        # Try to take center if available
        if 4 in available_moves:
            return 4

        # Try to take corners
        corners = [0, 2, 6, 8]
        available_corners = [c for c in corners if c in available_moves]
        if available_corners:
            return random.choice(available_corners)

        # Take any available edge
        edges = [1, 3, 5, 7]
        available_edges = [e for e in edges if e in available_moves]
        if available_edges:
            return random.choice(available_edges)

        return random.choice(available_moves)

    def check_winner(self, board):
        # Check rows
        for i in range(0, 9, 3):
            if board[i] == board[i+1] == board[i+2] != 0:
                return board[i]
        # Check columns
        for i in range(3):
            if board[i] == board[i+3] == board[i+6] != 0:
                return board[i]
        # Check diagonals
        if board[0] == board[4] == board[8] != 0:
            return board[0]
        if board[2] == board[4] == board[6] != 0:
            return board[2]
        return 0

    def choose_move(self, board, difficulty=None):
        difficulty = difficulty or self.difficulty
        available_moves = self.get_available_moves(board)
        
        if not available_moves:
            return None
            
        if difficulty == 'easy':
            # Random moves 80% of the time
            if random.random() < 0.8:
                return self.make_random_move(board)
            return self.make_smart_move(board, 2)
        elif difficulty == 'medium':
            # Random moves 40% of the time
            if random.random() < 0.4:
                return self.make_random_move(board)
            return self.make_smart_move(board, 2)
        else:  # hard
            # Always make smart moves
            return self.make_smart_move(board, 2)

ai = TicTacToeAI()

@app.route('/ai_move', methods=['POST'])
def ai_move():
    try:
        data = request.get_json()
        if not data or 'board' not in data:
            return jsonify({'error': 'Invalid request data'}), 400

        board = data['board']
        if len(board) != 9:
            return jsonify({'error': 'Invalid board format'}), 400

        move = ai.choose_move(board)
        if move is None:
            return jsonify({'error': 'No available moves'}), 400

        return jsonify({'move': move})
    except Exception as e:
        logger.error(f"Error in ai_move: {str(e)}\n{traceback.format_exc()}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/set_difficulty', methods=['POST'])
def set_difficulty():
    try:
        data = request.get_json()
        if not data or 'difficulty' not in data:
            return jsonify({'error': 'Invalid request data'}), 400

        difficulty = data['difficulty']
        if difficulty not in ['easy', 'medium', 'hard']:
            return jsonify({'error': 'Invalid difficulty level'}), 400

        ai.difficulty = difficulty
        return jsonify({'status': 'success', 'difficulty': difficulty})
    except Exception as e:
        logger.error(f"Error in set_difficulty: {str(e)}\n{traceback.format_exc()}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/train', methods=['POST'])
def train_ai():
    try:
        if ai.is_training:
            return jsonify({'error': 'Training already in progress'}), 400

        ai.is_training = True
        ai.training_progress = 0
        
        # Simulate training progress
        for i in range(1, 101):
            ai.training_progress = i
            # Simulate training work
            import time
            time.sleep(0.05)
            
        ai.is_training = False
        return jsonify({'status': 'success', 'progress': 100})
    except Exception as e:
        ai.is_training = False
        logger.error(f"Error in train_ai: {str(e)}\n{traceback.format_exc()}")
        return jsonify({'error': 'Internal server error'}), 500

@app.route('/training_status', methods=['GET'])
def training_status():
    try:
        return jsonify({
            'is_training': ai.is_training,
            'progress': ai.training_progress
        })
    except Exception as e:
        logger.error(f"Error in training_status: {str(e)}\n{traceback.format_exc()}")
        return jsonify({'error': 'Internal server error'}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)