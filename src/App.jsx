import { useState, useEffect } from 'react'
import './App.css'

// ШАГ 3: Данные карточек — используем эмодзи вместо картинок (не нужно скачивать файлы)
const cardsData = [
  { id: 1, value: '🍎' },
  { id: 2, value: '🚀' },
  { id: 3, value: '🎯' },
  { id: 4, value: '🦁' },
  { id: 5, value: '🌈' },
  { id: 6, value: '🎮' },
]

// Функция перемешивания карточек
const shuffleCards = (array) => {
  return array.sort(() => Math.random() - 0.5)
}

function App() {
  // Состояния (хуки)
  const [cards, setCards] = useState([])           // колода карточек
  const [flipped, setFlipped] = useState([])       // перевёрнутые карточки
  const [moves, setMoves] = useState(0)            // ДОП 1: счётчик ходов
  const [time, setTime] = useState(0)              // ДОП 2: таймер (секунды)
  const [gameStarted, setGameStarted] = useState(false)  // запущена ли игра
  const [gameWon, setGameWon] = useState(false)    // ДОП 5: выиграл ли игрок
  const [isLocked, setIsLocked] = useState(false)  // ДОП 4: блокировка клика

  // ШАГ 3 + Старт игры: useEffect запускается один раз при загрузке
  useEffect(() => {
    initGame()
  }, [])

  // ДОП 2: Таймер — запускается когда игра началась и останавливается при победе
  useEffect(() => {
    let interval = null
    if (gameStarted && !gameWon) {
      interval = setInterval(() => {
        setTime(prev => prev + 1)
      }, 1000)
    }
    return () => clearInterval(interval)  // очищаем интервал при размонтировании
  }, [gameStarted, gameWon])

  // Проверка совпадения карточек (из лабы, строки 43-69)
  useEffect(() => {
    if (flipped.length !== 2) return

    const [firstId, secondId] = flipped
    const firstCard = cards.find(c => c.uniqueId === firstId)
    const secondCard = cards.find(c => c.uniqueId === secondId)

    setMoves(prev => prev + 1)  // ДОП 1: увеличиваем счётчик ходов
    setIsLocked(true)            // ДОП 4: блокируем клики пока идёт проверка

    if (firstCard.value === secondCard.value) {
      // Совпали — помечаем isMatched: true
      setCards(prev =>
        prev.map(card =>
          card.value === firstCard.value
            ? { ...card, isMatched: true }
            : card
        )
      )
      setFlipped([])
      setIsLocked(false)
    } else {
      // Не совпали — через 800мс переворачиваем обратно
      setTimeout(() => {
        setCards(prev =>
          prev.map(card =>
            card.uniqueId === firstId || card.uniqueId === secondId
              ? { ...card, isFlipped: false }
              : card
          )
        )
        setFlipped([])
        setIsLocked(false)
      }, 800)
    }
  }, [flipped])

  // ДОП 5: Проверка победы — если все карточки matched
  useEffect(() => {
    if (cards.length > 0 && cards.every(card => card.isMatched)) {
      setGameWon(true)
    }
  }, [cards])

  // Функция инициализации игры (ДОП 3: Restart)
  const initGame = () => {
    const duplicated = [...cardsData, ...cardsData]  // создаём пары (spread оператор!)
    const shuffled = shuffleCards(duplicated).map((card, index) => ({
      ...card,
      uniqueId: index,      // уникальный ID для React
      isFlipped: false,     // рубашкой вверх
      isMatched: false,     // пара не найдена
    }))
    setCards(shuffled)
    setFlipped([])
    setMoves(0)
    setTime(0)
    setGameStarted(false)
    setGameWon(false)
    setIsLocked(false)
  }

  // Переворот карточки (handleFlip, строки 33-41 из лабы)
  const handleFlip = (id) => {
    // ДОП 4: Запрет клика если уже открыто 2 карты или игра заблокирована
    if (isLocked) return
    if (flipped.length >= 2) return

    const card = cards.find(c => c.uniqueId === id)
    // Нельзя кликать на уже перевёрнутую или совпавшую карточку
    if (card.isFlipped || card.isMatched) return

    // Запускаем таймер при первом ходе
    if (!gameStarted) setGameStarted(true)

    // Переворачиваем карточку
    setCards(prev =>
      prev.map(c =>
        c.uniqueId === id ? { ...c, isFlipped: true } : c
      )
    )
    setFlipped(prev => [...prev, id])
  }

  // Форматирование времени для красивого отображения
  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0')
    const s = (seconds % 60).toString().padStart(2, '0')
    return `${m}:${s}`
  }

  return (
    <div className="app">
      <h1 className="title">Memory Game</h1>

      {/* ДОП 1 + 2: Счётчик ходов и таймер */}
      <div className="stats">
        <div className="stat">
          <span className="stat-label">Ходы</span>
          <span className="stat-value">{moves}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Время</span>
          <span className="stat-value">{formatTime(time)}</span>
        </div>
      </div>

      {/* ДОП 3: Кнопка Restart */}
      <button className="restart-btn" onClick={initGame}>
        🔄 Restart
      </button>

      {/* ДОП 5: Сообщение о победе */}
      {gameWon && (
        <div className="win-message">
          🎉 Ты выиграл! Ходов: {moves} | Время: {formatTime(time)}
        </div>
      )}

      {/* ШАГ 4: Сетка карточек */}
      <div className="grid">
        {cards.map((card) => (
          <div
            key={card.uniqueId}
            className={`card ${card.isFlipped || card.isMatched ? 'flipped' : ''} ${card.isMatched ? 'matched' : ''}`}
            onClick={() => handleFlip(card.uniqueId)}
          >
            <div className="inner">
              <div className="front">?</div>
              <div className="back">{card.value}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default App
