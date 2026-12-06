import Avatar from './Avatar.jsx'
import Icon from './Icon.jsx'
import profile from '../data/profile.js'

export default function FeaturePanel({ activeSection, conversations, darkMode, onCall, onNavigate, onOpenConversation, onReset, onToggleTheme }) {
  if (activeSection === 'contacts') {
    return (
      <div className="feature-view contacts-view">
        <header className="feature-header">
          <div>
            <p className="eyebrow">PEOPLE YOU KNOW</p>
            <h2>All contacts</h2>
            <p>{conversations.length} people in your chat list</p>
          </div>
          <button className="mobile-back icon-button feature-back" aria-label="Back to chats" onClick={() => onNavigate('chats')}>
            <Icon name="back" size={20} />
          </button>
        </header>
        <div className="contacts-grid">
          {conversations.map((conversation) => (
            <article className="contact-card" key={conversation.id}>
              <Avatar conversation={conversation} size="contact" />
              <strong>{conversation.name}</strong>
              <span className={conversation.online ? 'contact-card-online' : 'contact-card-status'}>
                {conversation.isGroup ? `${conversation.members?.length ?? 0} members` : conversation.status}
              </span>
              <div className="contact-card-actions">
                <button className="small-action" onClick={() => onOpenConversation(conversation.id)}>
                  <Icon name="chat" size={14} /> Message
                </button>
                <button className="icon-button" aria-label={`Call ${conversation.name}`} onClick={() => onCall('Voice', conversation)}>
                  <Icon name="phone" size={16} />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="feature-view settings-view">
      <header className="feature-header">
        <div>
          <p className="eyebrow">MAKE IT YOURS</p>
          <h2>Settings</h2>
          <p>Personalize your chat experience.</p>
        </div>
        <button className="mobile-back icon-button feature-back" aria-label="Back to chats" onClick={() => onNavigate('chats')}>
          <Icon name="back" size={20} />
        </button>
      </header>
      <div className="settings-profile">
        <div className="rail-profile settings-avatar" aria-label={`${profile.name} avatar`}>{profile.initials}</div>
        <div><strong>{profile.name}</strong><span>Available on Chatterbox ✨</span></div>
        <span className="profile-presence"><span /> Online</span>
      </div>
      <section className="settings-card">
        <div className="settings-card-heading">
          <span className="settings-icon"><Icon name="sun" size={18} /></span>
          <div><strong>Appearance</strong><span>Make yourself at home</span></div>
        </div>
        <div className="settings-option">
          <span><strong>Dark mode</strong><small>Use a darker color palette</small></span>
          <button className={`toggle-switch${darkMode ? ' on' : ''}`} role="switch" aria-checked={darkMode} aria-label="Dark mode" onClick={onToggleTheme}><span /></button>
        </div>
      </section>
      <section className="settings-card">
        <div className="settings-card-heading">
          <span className="settings-icon"><Icon name="chat" size={18} /></span>
          <div><strong>Privacy &amp; storage</strong><span>Your conversations stay on this device</span></div>
        </div>
        <div className="storage-status"><span>LOCAL STORAGE</span><strong>On this device</strong><span className="storage-check">✓</span></div>
      </section>
      <section className="settings-card settings-danger">
        <div><strong>Reset demo data</strong><span>Restore the original chats and lists.</span></div>
        <button className="reset-button" onClick={onReset}>Reset data</button>
      </section>
    </div>
  )
}
