import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Message from './models/messageModel.js';

dotenv.config();

const consolidateMessages = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to DB");

        const allMessages = await Message.find().sort({ createdAt: 1 });
        
        // Group by product + sender
        const groups = {};
        for (const msg of allMessages) {
            const key = `${msg.product}_${msg.sender}`;
            if (!groups[key]) {
                groups[key] = [];
            }
            groups[key].push(msg);
        }

        for (const key in groups) {
            const msgs = groups[key];
            if (msgs.length > 1) {
                console.log(`Found ${msgs.length} messages for key ${key}. Consolidating...`);
                // The main doc is the first one
                const mainMsg = msgs[0];
                
                // Add all other messages to mainMsg as replies
                for (let i = 1; i < msgs.length; i++) {
                    const duplicate = msgs[i];
                    // The first message of the duplicate
                    mainMsg.replies.push({
                        senderRole: 'buyer', // assuming initial message is from buyer
                        message: duplicate.message || "Unknown msg",
                        createdAt: duplicate.createdAt || new Date()
                    });
                    
                    // The replies of the duplicate
                    if (duplicate.replies && duplicate.replies.length > 0) {
                        for (const r of duplicate.replies) {
                            mainMsg.replies.push(r);
                        }
                    }

                    // Delete the duplicate
                    await Message.findByIdAndDelete(duplicate._id);
                    console.log(`Deleted duplicate: ${duplicate._id}`);
                }

                // Sort replies by createdAt
                mainMsg.replies.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
                await mainMsg.save();
                console.log("Saved main message.");
            }
        }
        
        console.log("Done consolidating.");
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}

consolidateMessages();
