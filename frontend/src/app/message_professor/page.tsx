'use client'

import { useEffect, useState } from 'react'
import Studentnavbar from '../components/studentnavbar'
interface Professor {
  user_id: number
  first_name: string
  last_name: string
  email: string
}

interface Message {
  id: number
  text: string
  sender: 'student' | 'professor'
  timestamp: Date
}

interface BackendMessage {
  id: number
  sender_id: number
  receiver_id: number
  content: string
  sent_at: string
}

export default function MessageProfessor() {
  const [professors, setProfessors] = useState<Professor[]>([])
  const [selectedProfessor, setSelectedProfessor] = useState<Professor | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentUserId, setCurrentUserId] = useState<number | null>(null)
  const [messagesLoading, setMessagesLoading] = useState(false)

  useEffect(() => {
    const fetchProfessors = async () => {
      try {
        const token = localStorage.getItem('token')
        
        // Get current user ID from token
        if (token) {
          const tokenPayload = JSON.parse(atob(token.split('.')[1]))
          setCurrentUserId(tokenPayload.sub)
        }
        
        const response = await fetch(`http://127.0.0.1:8001/fetch_professor_for_students`, {
          headers: { Authorization: `Bearer ${token}` }
        })

        if (!response.ok) {
          throw new Error('Failed to fetch professors')
        }

        const data = await response.json()
        setProfessors(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred')
      } finally {
        setLoading(false)
      }
    }

    fetchProfessors()
  }, [])

  const fetchMessagesForConversation = async () => {
    if (!selectedProfessor || !currentUserId) {
      console.log('Cannot fetch: selectedProfessor or currentUserId missing', { selectedProfessor, currentUserId })
      return
    }
    
    try {
      setMessagesLoading(true)
      const token = localStorage.getItem('token')
      console.log('Fetching messages for professor:', selectedProfessor.user_id, 'current user:', currentUserId)
      
      const response = await fetch('http://127.0.0.1:8005/fetch_messages', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error('Response not ok:', response.status, errorText)
        throw new Error('Failed to fetch messages')
      }

      const data = await response.json()
      console.log('All messages from API:', data)
      console.log('Current user ID type:', typeof currentUserId, 'value:', currentUserId)
      console.log('Selected professor ID type:', typeof selectedProfessor.user_id, 'value:', selectedProfessor.user_id)
      
      // Filter messages for the selected professor conversation
      // Convert IDs to numbers to ensure proper comparison
      const currentUserIdNum = Number(currentUserId)
      const professorIdNum = Number(selectedProfessor.user_id)
      
      const conversationMessages = data.messages.filter((msg: BackendMessage) => {
        const msgSenderId = Number(msg.sender_id)
        const msgReceiverId = Number(msg.receiver_id)
        
        const isMatch = (msgSenderId === currentUserIdNum && msgReceiverId === professorIdNum) ||
                       (msgSenderId === professorIdNum && msgReceiverId === currentUserIdNum)
        
        console.log(`Message ${msg.id}: sender=${msgSenderId}, receiver=${msgReceiverId}, matches=${isMatch}`)
        return isMatch
      })

      console.log('Filtered conversation messages:', conversationMessages)

      // Transform to display format
      const displayMessages: Message[] = conversationMessages.map((msg: BackendMessage) => {
        const msgSenderId = Number(msg.sender_id)
        const sender = msgSenderId === currentUserIdNum ? 'student' : 'professor'
        console.log(`Message ${msg.id}: sender_id=${msgSenderId}, currentUser=${currentUserIdNum}, determined sender=${sender}`)
        
        return {
          id: msg.id,
          text: msg.content,
          sender: sender,
          timestamp: new Date(msg.sent_at)
        }
      })

      console.log('Display messages:', displayMessages)
      setMessages(displayMessages)
    } catch (err) {
      console.error('Error fetching messages:', err)
      alert('Error loading messages. Check console for details.')
    } finally {
      setMessagesLoading(false)
    }
  }

  useEffect(() => {
    if (selectedProfessor && currentUserId) {
      fetchMessagesForConversation()
      
      // Poll for new messages every 3 seconds
      const interval = setInterval(fetchMessagesForConversation, 3000)
      return () => clearInterval(interval)
    }
  }, [selectedProfessor, currentUserId])

  const handleSelectProfessor = (professor: Professor) => {
    setSelectedProfessor(professor)
  }

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedProfessor) return
    
    try {
      const token = localStorage.getItem('token')
      
      // Get current user ID from token
      const tokenPayload = JSON.parse(atob(token!.split('.')[1]))
      const senderId = tokenPayload.sub
      
      const response = await fetch('http://127.0.0.1:8005/send_message_users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          sender_id: senderId,
          receiver_id: selectedProfessor.user_id,
          content: newMessage
        })
      })

      if (!response.ok) {
        throw new Error('Failed to send message')
      }

      setNewMessage('')
      // Fetch messages immediately after sending to update the conversation
      await fetchMessagesForConversation()
    } catch (err) {
      console.error('Error sending message:', err)
      alert('Failed to send message')
    }
  }

  if (loading) {
    return <div className="p-4">Loading professors...</div>
  }

  if (error) {
    return <div className="p-4 text-red-500">Error: {error}</div>
  }

  return (
    <>
    <Studentnavbar/>
    <div className="flex h-screen bg-gray-100">
      {/* Professors List - Left Sidebar */}
      <div className="w-80 bg-white border-r border-gray-300 flex flex-col">
        <div className="p-4 border-b border-gray-300">
          <h1 className="text-xl font-bold">Messages</h1>
        </div>
        <div className="flex-1 overflow-y-auto">
          {professors.map((professor) => (
            <div
              key={professor.user_id}
              onClick={() => handleSelectProfessor(professor)}
              className={`p-4 border-b border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors ${
                selectedProfessor?.user_id === professor.user_id ? 'bg-blue-50' : ''
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold">
                  {professor.first_name ? professor.first_name.charAt(0).toUpperCase() : 'P'}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{professor.first_name && professor.last_name ? `${professor.first_name} ${professor.last_name}` : 'Unknown'}</h3>
                  <p className="text-sm text-gray-500 truncate">{professor.email || ''}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Chat Area - Right Side */}
      <div className="flex-1 flex flex-col">
        {selectedProfessor ? (
          <>
            {/* Chat Header */}
            <div className="bg-white p-4 border-b border-gray-300 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold">
                {selectedProfessor.first_name ? selectedProfessor.first_name.charAt(0).toUpperCase() : 'P'}
              </div>
              <div>
                <h2 className="font-semibold text-gray-900">{selectedProfessor.first_name && selectedProfessor.last_name ? `${selectedProfessor.first_name} ${selectedProfessor.last_name}` : 'Unknown'}</h2>
                <p className="text-sm text-gray-500">{selectedProfessor.email || ''}</p>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
              {messagesLoading && messages.length === 0 ? (
                <div className="text-center text-gray-500 mt-10">
                  Loading messages...
                </div>
              ) : messages.length === 0 ? (
                <div className="text-center text-gray-500 mt-10">
                  No messages yet. Start the conversation!
                </div>
              ) : (
                messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${
                      message.sender === 'student' ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    <div
                      className={`max-w-xs md:max-w-md lg:max-w-lg px-4 py-2 rounded-lg ${
                        message.sender === 'student'
                          ? 'bg-blue-500 text-white'
                          : 'bg-white text-gray-900'
                      }`}
                    >
                      <p>{message.text}</p>
                      <p
                        className={`text-xs mt-1 ${
                          message.sender === 'student' ? 'text-blue-100' : 'text-gray-500'
                        }`}
                      >
                        {new Date(message.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Message Input */}
            <div className="bg-white p-4 border-t border-gray-300">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Type a message..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:border-blue-500"
                />
                <button
                  onClick={handleSendMessage}
                  className="px-6 py-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                  disabled={!newMessage.trim()}
                >
                  Send
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            <div className="text-center">
              <svg
                className="mx-auto h-12 w-12 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
              <p className="mt-4 text-lg">Select a professor to start messaging</p>
            </div>
          </div>
        )}
      </div>
    </div>
    </>
  )
}