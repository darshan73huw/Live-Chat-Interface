export default function Avatar({ conversation, size = 'normal' }) {
  return (
    <span className={`avatar avatar-${size}${conversation.isGroup ? ' avatar-group' : ''}`}>
      {conversation.isGroup
        ? <span className="avatar-group-icon">👥</span>
        : <img src={conversation.avatar} alt={`${conversation.name} avatar`} />}
      {conversation.online && !conversation.isGroup && <span className="online-dot" />}
    </span>
  )
}
