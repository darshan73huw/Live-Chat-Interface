import { useEffect, useRef, useState } from 'react'
import Avatar from './components/Avatar.jsx'
import ConversationSidebar from './components/ConversationSidebar.jsx'
import FeaturePanel from './components/FeaturePanel.jsx'
import Icon from './components/Icon.jsx'
import { createInitialState } from './data/initialState.js'
import profile from './data/profile.js'
import './App.css'

const STORAGE_KEY = 'chatterbox-state'
const EMOJIS = ['😊', '😂', '❤️', '👍', '🎉', '👋', '✨', '🙌', '🥰', '🔥', '🤔', '☕']

function loadState() {
  const initialState = createInitialState()

  try {
    const savedState = localStorage.getItem(STORAGE_KEY)
    if (!savedState) return initialState

    const parsedState = JSON.parse(savedState)
    if (!parsedState || !Array.isArray(parsedState.conversations)) {
      console.error('Saved chats have an invalid format.')
      return initialState
    }
    return {
      ...initialState,
      ...parsedState,
      darkMode: parsedState.themeVersion === 1 ? parsedState.darkMode === true : initialState.darkMode,
      themeVersion: 1,
      customLists: Array.isArray(parsedState.customLists) ? parsedState.customLists : initialState.customLists,
      calls: Array.isArray(parsedState.calls) ? parsedState.calls : initialState.calls,
      conversations: parsedState.conversations.map((conversation) => {
        const seeded = initialState.conversations.find((item) => item.id === conversation.id)
        return {
          ...conversation,
          avatar: seeded?.avatar ?? conversation.avatar,
          messages: conversation.messages.map((message) => ({
            ...message,
            text: message.text.replaceAll('Ashish', profile.name.split(' ')[0]),
          })),
          favorite: conversation.favorite ?? seeded?.favorite ?? false,
          isGroup: conversation.isGroup ?? false,
        }
      }),
    }
  } catch (error) {
    console.error('Unable to load saved chats.', error)
    return initialState
  }
}

function formatTime(dateString) {
  return new Date(dateString).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
}

function dateLabel(dateString) {
  const date = new Date(dateString)
  const today = new Date()
  const yesterday = new Date()
  yesterday.setDate(today.getDate() - 1)

  if (date.toDateString() === today.toDateString()) return 'Today'
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday'
  return date.toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' })
}

function renderHighlightedText(text, query) {
  const searchTerm = query.trim()
  if (!searchTerm) return text

  const start = text.toLowerCase().indexOf(searchTerm.toLowerCase())
  if (start === -1) return text
  const end = start + searchTerm.length
  return <>{text.slice(0, start)}<mark>{text.slice(start, end)}</mark>{text.slice(end)}</>
}

function App() {
  const [state, setState] = useState(loadState)
  const [activeSection, setActiveSection] = useState('chats')
  const [chatFilter, setChatFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [chatSearch, setChatSearch] = useState('')
  const [chatSearchOpen, setChatSearchOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const [emojiOpen, setEmojiOpen] = useState(false)
  const [typingId, setTypingId] = useState(null)
  const [notice, setNotice] = useState('')
  const [dialogType, setDialogType] = useState(null)
  const [dialogName, setDialogName] = useState('')
  const [dialogMembers, setDialogMembers] = useState([])
  const [mobileChatOpen, setMobileChatOpen] = useState(false)
  const messageEndRef = useRef(null)
  const searchRef = useRef(null)
  const emojiRef = useRef(null)

  const { conversations, selectedId, darkMode } = state
  const customLists = state.customLists ?? []
  const selectedConversation = conversations.find((conversation) => conversation.id === selectedId)
  const visibleConversations = conversations
    .filter((conversation) => {
      if (!conversation.name.toLowerCase().includes(search.trim().toLowerCase())) return false
      if (activeSection !== 'chats') return !conversation.isGroup
      if (chatFilter === 'Unread') return conversation.unread > 0
      if (chatFilter === 'Favourites') return conversation.favorite
      if (chatFilter === 'Groups') return conversation.isGroup
      if (chatFilter.startsWith('list:')) {
        const list = customLists.find((item) => `list:${item.id}` === chatFilter)
        return list?.conversationIds.includes(conversation.id) ?? false
      }
      return true
    })
    .sort((a, b) => {
      const aTime = new Date(a.messages.at(-1)?.sentAt ?? 0)
      const bTime = new Date(b.messages.at(-1)?.sentAt ?? 0)
      return bTime - aTime
    })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch (error) {
      console.error('Unable to save chats.', error)
    }
  }, [state])

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [selectedId, selectedConversation?.messages.length, typingId])

  useEffect(() => {
    if (!notice) return undefined
    const timeout = window.setTimeout(() => setNotice(''), 2600)
    return () => window.clearTimeout(timeout)
  }, [notice])

  useEffect(() => {
    if (!typingId) return undefined
    const timeout = window.setTimeout(() => setTypingId(null), 1900)
    return () => window.clearTimeout(timeout)
  }, [typingId])

  useEffect(() => {
    function closeEmojiPicker(event) {
      if (emojiRef.current && !emojiRef.current.contains(event.target)) setEmojiOpen(false)
    }
    document.addEventListener('pointerdown', closeEmojiPicker)
    return () => document.removeEventListener('pointerdown', closeEmojiPicker)
  }, [])

  function openConversation(id) {
    setActiveSection('chats')
    setChatSearchOpen(false)
    setChatSearch('')
    setState((previous) => ({
      ...previous,
      selectedId: id,
      conversations: previous.conversations.map((conversation) =>
        conversation.id === id ? { ...conversation, unread: 0 } : conversation,
      ),
    }))
    setMobileChatOpen(true)
    setDraft('')
  }

  function startNewChat() {
    setActiveSection('chats')
    setChatFilter('All')
    setState((previous) => ({ ...previous, selectedId: null }))
    setMobileChatOpen(true)
    setSearch('')
    window.setTimeout(() => searchRef.current?.focus(), 0)
  }

  function focusConversationSearch() {
    setMobileChatOpen(false)
    window.setTimeout(() => searchRef.current?.focus(), 0)
  }

  function sendMessage(event) {
    event.preventDefault()
    const text = draft.trim()
    if (!text || !selectedConversation) return

    const sentAt = new Date().toISOString()
    setState((previous) => ({
      ...previous,
      conversations: previous.conversations.map((conversation) =>
        conversation.id === selectedConversation.id
          ? {
              ...conversation,
              unread: 0,
              messages: [...conversation.messages, {
                id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                text,
                sentAt,
                outgoing: true,
              }],
            }
          : conversation,
      ),
    }))
    setDraft('')
    setEmojiOpen(false)
    setTypingId(selectedConversation.id)
  }

  function addEmoji(emoji) {
    setDraft((previous) => `${previous}${emoji}`)
    setEmojiOpen(false)
    document.querySelector('.message-input')?.focus()
  }

  function toggleTheme() {
    setState((previous) => ({ ...previous, darkMode: !previous.darkMode }))
  }

  function navigateTo(section) {
    setActiveSection(section)
    setMobileChatOpen(section !== 'chats')
    setChatFilter('All')
  }

  function toggleFavorite(id) {
    setState((previous) => ({
      ...previous,
      conversations: previous.conversations.map((conversation) =>
        conversation.id === id ? { ...conversation, favorite: !conversation.favorite } : conversation,
      ),
    }))
  }

  function startCall(kind, conversation = selectedConversation) {
    if (!conversation) return
    setState((previous) => ({
      ...previous,
      calls: [{
        id: `call-${Date.now()}`,
        contactId: conversation.id,
        kind,
        direction: 'Outgoing',
        madeAt: new Date().toISOString(),
      }, ...(previous.calls ?? [])],
    }))
    setNotice(`${kind} call added to recent calls.`)
  }

  function toggleDialogMember(id) {
    setDialogMembers((previous) => (
      previous.includes(id) ? previous.filter((memberId) => memberId !== id) : [...previous, id]
    ))
  }

  function submitDialog(event) {
    event.preventDefault()
    const name = dialogName.trim()
    if (!name || dialogMembers.length === 0) return

    if (dialogType === 'list') {
      const id = `list-${Date.now()}`
      setState((previous) => ({
        ...previous,
        customLists: [...(previous.customLists ?? []), { id, name, conversationIds: dialogMembers }],
      }))
      setChatFilter(`list:${id}`)
      setActiveSection('chats')
      setMobileChatOpen(false)
    } else {
      const createdAt = new Date().toISOString()
      const id = `group-${Date.now()}`
      setState((previous) => ({
        ...previous,
        selectedId: id,
        conversations: [{
          id,
          name,
          avatar: null,
          online: false,
          status: `${dialogMembers.length} members`,
          favorite: false,
          isGroup: true,
          members: dialogMembers,
          unread: 0,
          messages: [{ id: `${id}-welcome`, text: 'Your group is ready. Say hello!', sentAt: createdAt, outgoing: true }],
        }, ...previous.conversations],
      }))
      setActiveSection('chats')
      setChatFilter('All')
      setMobileChatOpen(true)
    }

    setDialogType(null)
    setDialogName('')
    setDialogMembers([])
  }

  function resetDemoData() {
    if (!window.confirm('Reset chats, favorites, calls, and lists to the original demo data?')) return
    setState(createInitialState())
    setActiveSection('chats')
    setChatFilter('All')
    setMobileChatOpen(false)
    setNotice('Demo data has been reset.')
  }

  const groupedMessages = selectedConversation?.messages.reduce((groups, message) => {
    const label = dateLabel(message.sentAt)
    const lastGroup = groups[groups.length - 1]
    if (!lastGroup || lastGroup.label !== label) groups.push({ label, messages: [message] })
    else lastGroup.messages.push(message)
    return groups
  }, []) ?? []
  const matchingMessages = selectedConversation?.messages.filter((message) =>
    message.text.toLowerCase().includes(chatSearch.trim().toLowerCase()),
  ).length ?? 0
  const filterOptions = ['All', 'Unread', 'Favourites', 'Groups']

  return (
    <main className={`app-shell${darkMode ? ' theme-dark' : ''}`}>
      <ConversationSidebar
        activeSection={activeSection}
        chatFilter={chatFilter}
        chatFilterOptions={filterOptions}
        customLists={customLists}
        darkMode={darkMode}
        mobileChatOpen={mobileChatOpen}
        onNavigate={navigateTo}
        onNewChat={startNewChat}
        onOpenConversation={openConversation}
        onToggleTheme={toggleTheme}
        search={search}
        searchRef={searchRef}
        selectedId={selectedId}
        setChatFilter={setChatFilter}
        setDialogMembers={setDialogMembers}
        setDialogName={setDialogName}
        setDialogType={setDialogType}
        setSearch={setSearch}
        visibleConversations={visibleConversations}
      />

      <section className={`chat-panel${mobileChatOpen ? ' chat-panel-mobile-open' : ''}${activeSection !== 'chats' ? ' feature-panel' : ''}`}>
        {activeSection === 'chats' && selectedConversation ? (
          <>
            <header className="chat-header">
              <button className="mobile-back icon-button" onClick={() => setMobileChatOpen(false)} aria-label="Back to chats">
                <Icon name="back" size={21} />
              </button>
              <Avatar conversation={selectedConversation} size="header" />
              <div className="chat-contact">
                <h2>{selectedConversation.name}</h2>
                <p className={selectedConversation.online ? 'contact-online' : ''}>
                  <span className="status-dot" />
                  {selectedConversation.status}
                </p>
              </div>
              <div className="header-actions">
                <button className={`icon-button favorite-button${selectedConversation.favorite ? ' active' : ''}`} aria-label={selectedConversation.favorite ? 'Remove from favourites' : 'Add to favourites'} title={selectedConversation.favorite ? 'Remove from favourites' : 'Add to favourites'} onClick={() => toggleFavorite(selectedConversation.id)}>
                  <Icon name="star" size={18} />
                </button>
                <button className="icon-button" aria-label="Start voice call" onClick={() => startCall('Voice')}>
                  <Icon name="phone" size={19} />
                </button>
                <button className="icon-button" aria-label="Start video call" onClick={() => startCall('Video')}>
                  <Icon name="video" size={20} />
                </button>
                <span className="header-action-divider" />
                <button
                  className={`icon-button${chatSearchOpen ? ' tool-active' : ''}`}
                  aria-label="Search in chat"
                  title="Search in chat"
                  aria-expanded={chatSearchOpen}
                  onClick={() => { setChatSearchOpen((open) => !open); setChatSearch('') }}
                >
                  <Icon name="search" size={18} />
                </button>
                <button
                  className="icon-button more-button"
                  aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                  title={darkMode ? 'Light mode' : 'Dark mode'}
                  onClick={toggleTheme}
                >
                  <Icon name={darkMode ? 'sun' : 'moon'} size={19} />
                </button>
              </div>
            </header>

            {chatSearchOpen && (
              <div className="chat-search-bar">
                <Icon name="search" size={17} />
                <input
                  autoFocus
                  aria-label="Search messages"
                  placeholder="Search in this conversation"
                  value={chatSearch}
                  onChange={(event) => setChatSearch(event.target.value)}
                />
                {chatSearch && <span className="search-match-count">{matchingMessages} found</span>}
                <button className="icon-button" aria-label="Close chat search" onClick={() => { setChatSearchOpen(false); setChatSearch('') }}>
                  <Icon name="close" size={16} />
                </button>
              </div>
            )}

            <div className="message-area">
              <div className="chat-intro">
                <span className="intro-line" />
                <span>THIS IS THE BEGINNING OF YOUR CONVERSATION</span>
                <span className="intro-line" />
              </div>
              {groupedMessages.map((group) => (
                <div className="message-group" key={group.label}>
                  <div className="date-divider"><span>{group.label}</span></div>
                  {group.messages.map((message) => (
                    <div
                      className={`message-row${message.outgoing ? ' outgoing' : ''}${chatSearch.trim() ? (message.text.toLowerCase().includes(chatSearch.trim().toLowerCase()) ? ' search-match' : ' search-no-match') : ''}`}
                      key={message.id}
                    >
                      {!message.outgoing && <Avatar conversation={selectedConversation} size="message" />}
                      <div className={`message-bubble${message.outgoing ? ' sent' : ' received'}`}>
                        <p>{renderHighlightedText(message.text, chatSearch)}</p>
                        <span className="message-meta">
                          {formatTime(message.sentAt)}
                          {message.outgoing && <Icon name="check" size={14} />}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
              {typingId === selectedConversation.id && (
                <div className="typing-row">
                  <Avatar conversation={selectedConversation} size="message" />
                  <div className="typing-bubble" aria-label={`${selectedConversation.name} is typing`}>
                    <span /><span /><span />
                  </div>
                  <span className="typing-label">typing</span>
                </div>
              )}
              <div ref={messageEndRef} />
            </div>

            <form className="composer" onSubmit={sendMessage}>
              <div className="composer-tools" ref={emojiRef}>
                <button
                  type="button"
                  className={`tool-button emoji-button${emojiOpen ? ' tool-active' : ''}`}
                  aria-label="Add emoji"
                  aria-expanded={emojiOpen}
                  onClick={() => setEmojiOpen((open) => !open)}
                >
                  <Icon name="smile" size={21} />
                </button>
                {emojiOpen && (
                  <div className="emoji-picker" role="dialog" aria-label="Choose an emoji">
                    <p>Pick your mood</p>
                    <div>
                      {EMOJIS.map((emoji) => (
                        <button type="button" key={emoji} onClick={() => addEmoji(emoji)} aria-label={`Add ${emoji}`}>
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <input
                className="message-input"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Write a message..."
                aria-label="Write a message"
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault()
                    event.currentTarget.form?.requestSubmit()
                  }
                }}
              />
              <span className="composer-hint">↵</span>
              <button type="submit" className="send-button" aria-label="Send message" disabled={!draft.trim()}>
                <Icon name="send" size={18} />
              </button>
            </form>
            <p className="composer-caption">Press <kbd>Enter</kbd> to send <span>·</span> Keep it kind ✨</p>
          </>
        ) : activeSection === 'chats' ? (
          <div className="empty-state">
            <button className="empty-back icon-button mobile-back" onClick={() => setMobileChatOpen(false)} aria-label="Back to chats">
              <Icon name="back" size={21} />
            </button>
            <div className="empty-art">
              <span className="empty-sparkle sparkle-one">✦</span>
              <span className="empty-sparkle sparkle-two">✧</span>
              <span className="empty-chat-icon"><Icon name="chat" size={36} /></span>
            </div>
            <p className="eyebrow">A LITTLE LESS LONELY</p>
            <h2>Your next great<br />conversation starts here.</h2>
            <p className="empty-description">Choose someone from your chats, or search for a friend to pick up where you left off.</p>
            <button className="empty-action" onClick={focusConversationSearch}>
              Find a conversation <Icon name="search" size={16} />
            </button>
          </div>
        ) : (
          <FeaturePanel
            activeSection={activeSection}
            conversations={conversations}
            darkMode={darkMode}
            onCall={startCall}
            onNavigate={navigateTo}
            onOpenConversation={openConversation}
            onReset={resetDemoData}
            onToggleTheme={toggleTheme}
          />
        )}
      </section>

      {dialogType && (
        <div className="modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setDialogType(null)
        }}>
          <form className="feature-dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title" onSubmit={submitDialog}>
            <div className="dialog-heading">
              <div>
                <p className="eyebrow">{dialogType === 'group' ? 'BRING PEOPLE TOGETHER' : 'MAKE IT YOURS'}</p>
                <h2 id="dialog-title">{dialogType === 'group' ? 'Create a group' : 'Create a list'}</h2>
              </div>
              <button type="button" className="icon-button" aria-label="Close dialog" onClick={() => setDialogType(null)}>
                <Icon name="close" size={18} />
              </button>
            </div>
            <label className="dialog-label" htmlFor="dialog-name">{dialogType === 'group' ? 'Group name' : 'List name'}</label>
            <input
              id="dialog-name"
              className="dialog-input"
              autoFocus
              maxLength={40}
              placeholder={dialogType === 'group' ? 'e.g. Weekend plans' : 'e.g. Close friends'}
              value={dialogName}
              onChange={(event) => setDialogName(event.target.value)}
              required
            />
            <p className="dialog-label">Choose people</p>
            <div className="dialog-contacts">
              {conversations.filter((conversation) => !conversation.isGroup).map((conversation) => (
                <label className="dialog-contact" key={conversation.id}>
                  <input
                    type="checkbox"
                    checked={dialogMembers.includes(conversation.id)}
                    onChange={() => toggleDialogMember(conversation.id)}
                  />
                  <Avatar conversation={conversation} size="dialog" />
                  <span>{conversation.name}</span>
                </label>
              ))}
            </div>
            <div className="dialog-actions">
              <button type="button" className="dialog-cancel" onClick={() => setDialogType(null)}>Cancel</button>
              <button type="submit" className="small-action" disabled={!dialogName.trim() || dialogMembers.length === 0}>
                {dialogType === 'group' ? 'Create group' : 'Create list'}
              </button>
            </div>
          </form>
        </div>
      )}

      {notice && <div className="toast" role="status">{notice}</div>}
    </main>
  )
}

export default App
