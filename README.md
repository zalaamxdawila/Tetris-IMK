# Enhanced Tetris Game

A modern, visually appealing implementation of the classic Tetris game with enhanced features, animations, and an interesting scoring system.

## Features

- **Modern UI**: Attractive neon-style design with glowing effects
- **Animated Elements**: Line clear animations, level up notifications, and combo text
- **Progressive Difficulty**: Game speeds up as you reach higher levels
- **Advanced Scoring**: Points multiplier based on level and lines cleared
- **Next Piece Preview**: Shows the upcoming tetromino
- **Responsive Controls**: Arrow keys for movement, spacebar for hard drop

## File Structure

```
Tetris/
├── Tetris.html      # Main HTML structure
├── style.css        # All CSS styling
├── script.js        # Game logic and JavaScript functionality
└── README.md        # Project documentation
```

## Scoring System

- 1 line cleared: 40 points × current level
- 2 lines cleared: 100 points × current level
- 3 lines cleared: 300 points × current level
- 4 lines cleared (Tetris): 1200 points × current level
- Level increases every 10 lines, making the game progressively faster and more challenging

## Controls

- **Left/Right Arrow Keys**: Move tetromino horizontally
- **Up Arrow Key**: Rotate tetromino
- **Down Arrow Key**: Soft drop (move down faster)
- **Space Bar**: Hard drop (instantly drop the piece)
- **Start Button**: Begin or resume the game
- **Pause Button**: Pause the game
- **Reset Button**: Reset the game

## Technical Details

- Uses HTML5 Canvas for rendering
- Implements the Random Generator algorithm for fair piece distribution
- Uses the Super Rotation System (SRS) for rotations
- Optimized for performance with requestAnimationFrame

## How It Works

The game implements the classic Tetris gameplay with modern enhancements:

1. Tetrominoes fall from the top of the playfield
2. Players can move pieces horizontally and rotate them
3. When a piece lands, it becomes part of the playfield
4. Completed lines are cleared and the player scores points
5. The game speeds up as the player advances through levels
6. Game ends when new pieces can't enter the playfield

## Testing

You can see the game in action through this testing video:

[![Tetris Game Testing Video](https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg)]([https://www.youtube.com/watch?v=dQw4w9WgXcQ](https://youtu.be/iuiIQwu7nS0?si=5JJs57-zbBW-Wvwx))

*Note: This is a placeholder image. Replace with actual testing video.*

## Customization

To modify the game, simply edit the appropriate file:
- `style.css` to change appearance and animations
- `script.js` to modify game mechanics or scoring
- `Tetris.html` to adjust layout or add new UI elements# Tetris-IMK
