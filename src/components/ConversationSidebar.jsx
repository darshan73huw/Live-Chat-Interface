import Avatar from './Avatar.jsx'
import Icon from './Icon.jsx'
import profile from '../data/profile.js'

export default function ConversationSidebar({
  activeSection,
  chatFilter,
  chatFilterOptions,
  customLists,
  darkMode,
  mobileChatOpen,
  onNavigate,
  onNewChat,
  onOpenConversation,
  onToggleTheme,
  search,
  searchRef,
  selectedId,
  setChatFilter,
  setDialogMembers,
  setDialogName,
  setDialogType,
  setSearch,
  visibleConversations,
}) {
  const sectionName = {
    chats: 'Messages',
    contacts: 'Contacts',
    settings: 'Settings',
  }[activeSection]
  const listingContacts = activeSection === 'contacts'

  return (
    <>
      <aside className="app-rail" aria-label="Main navigation">
        <button className="brand-mark" aria-label="Chatter home" onClick={onNewChat}>
          <Icon name="chat" size={23} />
        </button>
        <div className="rail-divider" />
        <nav className="rail-nav" aria-label="Sections">
          {[
            ['chats', 'Chats', 'chat'],
            ['contacts', 'Contacts', 'contacts'],
          ].map(([section, label, icon]) => (
            <button
              key={section}
              className={`rail-action${activeSection === section ? ' active' : ''}`}
              aria-label={label}
              aria-current={activeSection === section ? 'page' : undefined}
              title={label}
              onClick={() => onNavigate(section)}
            >
              <Icon name={icon} size={20} />
            </button>
          ))}
        </nav>
        <div className="rail-spacer" />
        <button
          className={`rail-action${activeSection === 'settings' ? ' active' : ''}`}
          aria-label="Settings"
          aria-current={activeSection === 'settings' ? 'page' : undefined}
          title="Settings"
          onClick={() => onNavigate('settings')}
        >
          <Icon name="settings" size={20} />
        </button>
        <button
          className="rail-action"
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          title={darkMode ? 'Light mode' : 'Dark mode'}
          onClick={onToggleTheme}
        >
          <Icon name={darkMode ? 'sun' : 'moon'} size={20} />
        </button>
        <div className="rail-profile" aria-label={`${profile.name} profile`}>{profile.initials}</div>
      </aside>

      <aside className={`conversation-sidebar${mobileChatOpen ? ' sidebar-hidden-mobile' : ''}`}>
        <header className="sidebar-header">
          <div>
            <p className="eyebrow">YOUR SPACE</p>
            <h1>{sectionName}<span className="title-dot">.</span></h1>
          </div>
          <button className="icon-button compose-button" aria-label="Start a new chat" onClick={onNewChat}>
            <Icon name="compose" size={19} />
          </button>
        </header>

        <nav className="mobile-nav" aria-label="Sections">
          {[
            ['chats', 'Chats', 'chat'],
            ['contacts', 'Contacts', 'contacts'],
            ['settings', 'Settings', 'settings'],
          ].map(([section, label, icon]) => (
            <button
              key={section}
              className={`mobile-nav-item${activeSection === section ? ' active' : ''}`}
              aria-current={activeSection === section ? 'page' : undefined}
              onClick={() => onNavigate(section)}
            >
              <Icon name={icon} size={15} />{label}
            </button>
          ))}
        </nav>

        <label className="search-box">
          <Icon name="search" size={18} />
          <input
            ref={searchRef}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={listingContacts ? 'Search contacts' : 'Search conversations'}
            aria-label={listingContacts ? 'Search contacts' : 'Search conversations'}
          />
          {search && <button className="clear-search" onClick={() => setSearch('')} aria-label="Clear search">×</button>}
        </label>

        {activeSection === 'chats' && (
          <div className="filter-tabs" aria-label="Filter chats">
            {chatFilterOptions.map((filter) => (
              <button
                type="button"
                key={filter}
                className={`filter-tab${chatFilter === filter ? ' active' : ''}`}
                aria-pressed={chatFilter === filter}
                onClick={() => setChatFilter(filter)}
              >
                {filter}
              </button>
            ))}
            {customLists.map((list) => (
              <button
                type="button"
                key={list.id}
                className={`filter-tab custom-filter${chatFilter === `list:${list.id}` ? ' active' : ''}`}
                aria-pressed={chatFilter === `list:${list.id}`}
                onClick={() => setChatFilter(`list:${list.id}`)}
              >
                {list.name}
              </button>
            ))}
            <button
              type="button"
              className="create-list-button"
              aria-label="Create a list"
              title="Create a list"
              onClick={() => { setDialogType('list'); setDialogName(''); setDialogMembers([]) }}
            >
              <Icon name="plus" size={16} />
            </button>
          </div>
        )}

        <div className="list-heading">
          <span>
            {activeSection === 'chats' ? 'RECENT CONVERSATIONS'
              : listingContacts ? 'ALL CONTACTS' : 'YOUR CHATS'}
          </span>
          <span className="chat-count">{visibleConversations.length.toString().padStart(2, '0')}</span>
        </div>

        <div className="conversation-list">
          {visibleConversations.map((conversation) => {
            const lastMessage = conversation.messages.at(-1)
            const selected = conversation.id === selectedId
            return (
              <button
                key={conversation.id}
                className={`conversation-item${selected ? ' selected' : ''}`}
                onClick={() => onOpenConversation(conversation.id)}
                aria-current={selected ? 'true' : undefined}
              >
                <Avatar conversation={conversation} />
                <span className="conversation-copy">
                  <span className="conversation-topline">
                    <span className="conversation-name">{conversation.name}</span>
                    <span className="conversation-time">{lastMessage ? formatPreviewTime(lastMessage.sentAt) : ''}</span>
                  </span>
                  <span className="conversation-bottomline">
                    <span className="conversation-preview">
                      {lastMessage?.outgoing && <span className="preview-you">You: </span>}
                      {lastMessage?.text ?? 'Start a conversation'}
                    </span>
                    {conversation.unread > 0 && <span className="unread-count">{conversation.unread}</span>}
                    {conversation.favorite && <span className="list-favorite" aria-label="Favourite">★</span>}
                  </span>
                </span>
              </button>
            )
          })}
          {visibleConversations.length === 0 && (
            <div className="no-results">
              <span className="no-results-icon"><Icon name="search" size={20} /></span>
              <strong>{listingContacts ? 'No contacts found' : `No ${chatFilter.toLowerCase()} chats`}</strong>
              <span>Try another search or filter.</span>
            </div>
          )}
        </div>

        <footer className="sidebar-footer">
          <span className="footer-status-dot" />
          <span>Your messages stay on this device</span>
        </footer>
      </aside>
    </>
  )
}

function formatPreviewTime(dateString) {
  const date = new Date(dateString)
  const now = new Date()
  const yesterday = new Date()
  yesterday.setDate(now.getDate() - 1)
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  }
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday'
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' })
}
