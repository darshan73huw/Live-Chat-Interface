import profile from './profile.js'

const contactAvatars = {
  priya: '/avatars/priya.jpg',
  rahul: '/avatars/rahul.jpg',
  sneha: '/avatars/sneha.jpg',
  amit: '/avatars/amit.jpg',
  neha: '/avatars/neha.jpg',
  rohan: '/avatars/rohan.jpg',
}

export function createInitialState() {
  const now = new Date()
  const time = (minutesAgo) => new Date(now.getTime() - minutesAgo * 60_000).toISOString()
  const message = (id, text, minutesAgo, outgoing = false) => ({
    id,
    text,
    sentAt: time(minutesAgo),
    outgoing,
  })

  return {
    selectedId: 'priya',
    darkMode: true,
    themeVersion: 1,
    customLists: [],
    calls: [
      { id: 'call-priya', contactId: 'priya', kind: 'Video', direction: 'Outgoing', madeAt: time(38) },
      { id: 'call-rahul', contactId: 'rahul', kind: 'Voice', direction: 'Incoming', madeAt: time(170) },
    ],
    conversations: [
      {
        id: 'priya',
        name: 'Priya Sharma',
        avatar: contactAvatars.priya,
        online: true,
        status: 'Online',
        favorite: true,
        isGroup: false,
        unread: 0,
        messages: [
          message('p1', `Hey ${profile.name.split(' ')[0]}! 👋`, 18),
          message('p2', 'Hey Priya! How are you?', 17, true),
          message('p3', 'I’m good, thanks! 😊', 16),
          message('p4', 'Great! Are you free for a quick call?', 15, true),
          message('p5', 'Yes, sure. Let’s do it now.', 14),
          message('p6', 'Perfect! I’ll join in 2 mins.', 13, true),
          message('p7', 'See you soon!', 12),
        ],
      },
      {
        id: 'rahul',
        name: 'Rahul Verma',
        avatar: contactAvatars.rahul,
        online: true,
        status: 'Online',
        favorite: false,
        isGroup: false,
        unread: 2,
        messages: [
          message('r1', 'Are we still on for lunch?', 58, true),
          message('r2', 'Absolutely! See you at 1 😊', 46),
          message('r3', 'Perfect, see you there!', 39, true),
          message('r4', 'Okay, perfect 👍', 24),
        ],
      },
      {
        id: 'sneha',
        name: 'Sneha Patel',
        avatar: contactAvatars.sneha,
        online: false,
        status: 'last seen today at 11:42 AM',
        favorite: false,
        isGroup: false,
        unread: 0,
        messages: [message('s1', 'Thanks! That really helped 😊', 180)],
      },
      {
        id: 'amit',
        name: 'Amit Singh',
        avatar: contactAvatars.amit,
        online: true,
        status: 'Online',
        favorite: false,
        isGroup: false,
        unread: 0,
        messages: [message('a1', 'Let’s catch up tomorrow?', 420, true)],
      },
      {
        id: 'neha',
        name: 'Neha Gupta',
        avatar: contactAvatars.neha,
        online: false,
        status: 'last seen yesterday',
        favorite: false,
        isGroup: false,
        unread: 0,
        messages: [message('n1', 'Sounds good!', 1440)],
      },
      {
        id: 'rohan',
        name: 'Rohan Mehta',
        avatar: contactAvatars.rohan,
        online: true,
        status: 'Online',
        favorite: false,
        isGroup: false,
        unread: 0,
        messages: [message('ro1', 'Great work on the presentation!', 2880)],
      },
    ],
  }
}
