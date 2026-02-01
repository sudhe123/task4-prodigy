const Message = require('../models/Message');

module.exports = (io, socket) => {
    // Join a room
    socket.on('join_room', (room) => {
        socket.join(room);
        console.log(`User ${socket.id} joined room: ${room}`);
    });

    // Send message
    socket.on('send_message', async (data) => {
        // data: { room, content, senderId }
        // Save to DB
        try {
            // const newMessage = new Message({ sender: data.senderId, content: data.content, room: data.room });
            // await newMessage.save();
            // Emit to room
            socket.to(data.room).emit('receive_message', data);
        } catch (err) {
            console.error("Error sending message:", err);
        }
    });

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
    });
};
