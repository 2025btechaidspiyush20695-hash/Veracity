import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMessageSquare, FiCheck, FiClock, FiAlertCircle, FiSend } from 'react-icons/fi';
import { useShop } from '../../context/ShopContext';

import { getImageUrl } from '../../utils/api';

const CustomerMessages = () => {
    const { fetchSellerMessages, markMessageRead, replyToMessage } = useShop();
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedChatId, setSelectedChatId] = useState(null);
    const [replyText, setReplyText] = useState('');
    const [isReplying, setIsReplying] = useState(false);

    useEffect(() => {
        loadMessages();
    }, []);

    useEffect(() => {
        if (messages.length > 0 && !selectedChatId) {
            setSelectedChatId(messages[0]._id);
        }
    }, [messages, selectedChatId]);

    const loadMessages = async () => {
        setLoading(true);
        try {
            const data = await fetchSellerMessages();
            setMessages(data || []);
        } catch (error) {
            console.error("Failed to fetch messages", error);
        }
        setLoading(false);
    };

    const handleSelectChat = async (chat) => {
        setSelectedChatId(chat._id);
        setReplyText('');
        if (chat.sellerHasUnread) {
            try {
                await markMessageRead(chat._id);
                setMessages(prev => prev.map(msg => 
                    msg._id === chat._id ? { ...msg, sellerHasUnread: false } : msg
                ));
            } catch (error) {
                console.error('Failed to mark message as read.', error);
            }
        }
    };

    const handleSendReply = async (e) => {
        e?.preventDefault();
        if (!replyText || replyText.trim() === '' || !selectedChatId) return;

        setIsReplying(true);
        try {
            const updatedMsg = await replyToMessage(selectedChatId, replyText);
            setMessages(prev => prev.map(msg => msg._id === selectedChatId ? updatedMsg : msg));
            setReplyText('');
        } catch (error) {
            alert('Failed to send reply.');
        } finally {
            setIsReplying(false);
        }
    };

    const unreadCount = messages.filter(m => m.sellerHasUnread).length;
    const activeChat = messages.find(m => m._id === selectedChatId);

    if (loading) {
        return (
            <div className="w-full min-h-[400px] flex items-center justify-center">
                <div className="w-10 h-10 border-4 border-[var(--color-brand-orange)] border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 h-full flex flex-col">
            {/* Header section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-gradient-to-r from-[#1A1A1A] to-[#252525] border border-white/10 rounded-3xl p-6 md:p-8 shadow-xl relative overflow-hidden shrink-0">
                <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--color-brand-orange)]/10 rounded-full blur-3xl transform translate-x-1/3 -translate-y-1/3 pointer-events-none"></div>
                <div className="relative z-10">
                    <h1 className="text-2xl md:text-3xl font-black text-white mb-1 md:mb-2 flex items-center gap-3">
                        <FiMessageSquare className="text-[var(--color-brand-orange)]" />
                        Customer Messages
                    </h1>
                    <p className="text-sm md:text-base text-gray-400">View and manage messages from your buyers.</p>
                </div>
                <div className="hidden md:flex items-center gap-4 bg-black/40 border border-white/10 px-6 py-4 rounded-2xl relative z-10">
                    <div>
                        <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Unread Messages</p>
                        <p className={`text-2xl font-black mt-1 ${unreadCount > 0 ? 'text-[var(--color-brand-orange)]' : 'text-green-400'}`}>
                            {unreadCount}
                        </p>
                    </div>
                </div>
            </div>

            {/* Split View Layout */}
            <div className="glass bg-[#151515] border border-white/10 rounded-3xl overflow-hidden flex h-[600px] shadow-2xl relative">
                {messages.length > 0 ? (
                    <>
                        {/* LEFT PANE: Chat List */}
                        <div className={`w-full md:w-1/3 border-r border-white/5 flex flex-col bg-black/20 ${selectedChatId ? 'hidden md:flex' : 'flex'}`}>
                            <div className="p-4 border-b border-white/5 bg-white/[0.02]">
                                <h3 className="text-white font-bold tracking-wider">Conversations</h3>
                            </div>
                            <div className="flex-1 overflow-y-auto custom-scrollbar">
                                {messages.map(chat => {
                                    const latestMsg = chat.replies?.length > 0 
                                        ? chat.replies[chat.replies.length - 1].message 
                                        : chat.message;
                                    const isSelected = selectedChatId === chat._id;
                                    
                                    return (
                                        <div 
                                            key={chat._id} 
                                            onClick={() => handleSelectChat(chat)}
                                            className={`p-4 border-b border-white/5 cursor-pointer transition-colors relative flex items-center gap-3 hover:bg-white/[0.04]
                                                ${isSelected ? 'bg-white/[0.08] shadow-[inset_4px_0_0_var(--color-brand-orange)]' : ''}
                                            `}
                                        >
                                            <div className="relative shrink-0">
                                                {chat.product?.images?.[0] ? (
                                                    <img src={getImageUrl(chat.product.images[0])} alt="Product" className="w-12 h-12 rounded-xl object-cover bg-black/50 border border-white/10" />
                                                ) : (
                                                    <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                                                        <FiMessageSquare className="text-gray-500" />
                                                    </div>
                                                )}
                                                {chat.sellerHasUnread && (
                                                    <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-[var(--color-brand-orange)] animate-pulse shadow-[0_0_8px_var(--color-brand-orange)] border-2 border-[#151515]"></span>
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex justify-between items-center mb-1">
                                                    <h4 className="text-white font-bold text-sm truncate">{chat.sender?.name || 'Unknown Buyer'}</h4>
                                                    <span className="text-[10px] text-gray-500 shrink-0">
                                                        {new Date(chat.updatedAt || chat.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-[var(--color-brand-orange)] uppercase font-bold tracking-wider truncate mb-1">
                                                    {chat.product?.name || 'Product'}
                                                </p>
                                                <p className={`text-xs truncate ${chat.sellerHasUnread ? 'text-gray-200 font-bold' : 'text-gray-500'}`}>
                                                    {latestMsg}
                                                </p>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>

                        {/* RIGHT PANE: Active Chat */}
                        <div className={`w-full md:w-2/3 flex flex-col bg-[#1A1A1A] ${!selectedChatId ? 'hidden md:flex items-center justify-center' : 'flex'}`}>
                            {activeChat ? (
                                <>
                                    {/* Chat Header */}
                                    <div className="p-4 md:p-6 border-b border-white/5 flex items-center gap-4 bg-white/[0.02] shrink-0">
                                        <button 
                                            className="md:hidden text-gray-400 hover:text-white"
                                            onClick={() => setSelectedChatId(null)}
                                        >
                                            ← Back
                                        </button>
                                        <div className="shrink-0 hidden sm:block">
                                            {activeChat.product?.images?.[0] ? (
                                                <img src={getImageUrl(activeChat.product.images[0])} alt={activeChat.product?.name} className="w-14 h-14 bg-black/50 rounded-xl object-cover border border-white/10 shadow-md" />
                                            ) : (
                                                <div className="w-14 h-14 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center">
                                                    <span className="text-[10px] text-gray-500">No Image</span>
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h2 className="text-white font-bold text-lg truncate flex items-center gap-2">
                                                {activeChat.sender?.name || 'Unknown Buyer'}
                                            </h2>
                                            <p className="text-xs text-[var(--color-brand-orange)] font-bold uppercase tracking-wider truncate flex items-center gap-2">
                                                Regarding: {activeChat.product?.name || 'Unknown Product'}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Chat Messages Container */}
                                    <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 custom-scrollbar bg-gradient-to-b from-transparent to-black/20">
                                        {/* Original Message */}
                                        <div className="flex justify-start">
                                            <div className="max-w-[85%] md:max-w-[75%]">
                                                <div className="flex items-center gap-2 mb-1 pl-1">
                                                    <span className="text-xs font-bold text-gray-400">{activeChat.sender?.name}</span>
                                                    <span className="text-[10px] text-gray-600 font-medium">{new Date(activeChat.createdAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</span>
                                                </div>
                                                <div className="relative p-4 text-sm shadow-lg bg-black/40 border border-white/5 text-gray-200 rounded-2xl rounded-tl-sm">
                                                    <div className="absolute top-0 left-[-6px] w-0 h-0 border-r-[8px] border-r-black/40 border-b-[10px] border-b-transparent border-t-[0px]"></div>
                                                    <p className="whitespace-pre-wrap leading-relaxed">{activeChat.message}</p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Threaded Replies */}
                                        {activeChat.replies?.map((reply, idx) => (
                                            <div key={idx} className={`flex ${reply.senderRole === 'seller' ? 'justify-end' : 'justify-start'}`}>
                                                <div className="max-w-[85%] md:max-w-[75%]">
                                                    <div className={`flex items-center gap-2 mb-1 px-1 ${reply.senderRole === 'seller' ? 'justify-end' : 'justify-start'}`}>
                                                        <span className="text-xs font-bold text-gray-400">
                                                            {reply.senderRole === 'seller' ? 'You' : (activeChat.sender?.name || 'Buyer')}
                                                        </span>
                                                        <span className="text-[10px] text-gray-600 font-medium">
                                                            {new Date(reply.createdAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                                                        </span>
                                                    </div>
                                                    <div className={`relative p-4 text-sm shadow-lg ${
                                                        reply.senderRole === 'seller' 
                                                            ? 'bg-[var(--color-brand-orange)]/20 border border-[var(--color-brand-orange)]/30 text-white rounded-2xl rounded-tr-sm' 
                                                            : 'bg-black/40 border border-white/5 text-gray-200 rounded-2xl rounded-tl-sm'
                                                    }`}>
                                                        {reply.senderRole === 'seller' && (
                                                            <div className="absolute top-0 right-[-6px] w-0 h-0 border-l-[8px] border-l-[var(--color-brand-orange)]/20 border-b-[10px] border-b-transparent border-t-[0px]"></div>
                                                        )}
                                                        {reply.senderRole === 'buyer' && (
                                                            <div className="absolute top-0 left-[-6px] w-0 h-0 border-r-[8px] border-r-black/40 border-b-[10px] border-b-transparent border-t-[0px]"></div>
                                                        )}
                                                        <p className="whitespace-pre-wrap leading-relaxed">{reply.message}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Chat Input */}
                                    <div className="p-4 bg-black/40 border-t border-white/5 shrink-0">
                                        <form onSubmit={handleSendReply} className="flex gap-3 bg-white/5 border border-white/10 rounded-2xl p-2 items-end transition-colors focus-within:border-[var(--color-brand-orange)]/50 focus-within:bg-white/10">
                                            <textarea 
                                                value={replyText}
                                                onChange={(e) => setReplyText(e.target.value)}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter' && !e.shiftKey) {
                                                        e.preventDefault();
                                                        handleSendReply(e);
                                                    }
                                                }}
                                                placeholder="Type your reply... (Press Enter to send)"
                                                className="flex-1 bg-transparent resize-none p-3 text-white text-sm focus:outline-none min-h-[48px] max-h-[120px] custom-scrollbar"
                                                rows={1}
                                            />
                                            <button 
                                                type="submit"
                                                disabled={!replyText.trim() || isReplying}
                                                className="h-12 w-12 flex items-center justify-center shrink-0 bg-[var(--color-brand-orange)] hover:bg-orange-500 text-white rounded-xl transition-colors disabled:opacity-50 disabled:hover:bg-[var(--color-brand-orange)] shadow-md"
                                            >
                                                {isReplying ? (
                                                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                                ) : (
                                                    <FiSend size={18} className="-ml-1" />
                                                )}
                                            </button>
                                        </form>
                                    </div>
                                </>
                            ) : (
                                <div className="flex flex-col items-center text-center p-8">
                                    <FiMessageSquare className="text-6xl text-gray-600 mb-6" />
                                    <h3 className="text-xl font-bold text-white mb-2">Select a Conversation</h3>
                                    <p className="text-gray-400 max-w-sm">Choose a chat from the left sidebar to view messages and reply to buyers.</p>
                                </div>
                            )}
                        </div>
                    </>
                ) : (
                    <div className="w-full flex flex-col items-center justify-center text-center p-12">
                        <FiAlertCircle className="text-6xl text-gray-600 mb-6" />
                        <h3 className="text-xl font-bold text-white mb-2">No Messages Yet</h3>
                        <p className="text-gray-400 max-w-md">You haven't received any messages from buyers yet. When you do, they'll show up here.</p>
                    </div>
                )}
            </div>
        </motion.div>
    );
};

export default CustomerMessages;
