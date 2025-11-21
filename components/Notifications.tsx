import React, { useState, useRef, useEffect } from 'react';
import { Bell, FileText, CheckCircle } from 'lucide-react';
import { Notification } from '../types';

interface NotificationsProps {
  notifications: Notification[];
  onNotificationClick: (notification: Notification) => void;
  onMarkAllAsRead: () => void;
}

const formatTimeAgo = (date: Date): string => {
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + " năm trước";
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + " tháng trước";
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + " ngày trước";
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + " giờ trước";
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + " phút trước";
  return "Vừa xong";
}

export const Notifications: React.FC<NotificationsProps> = ({ notifications, onNotificationClick, onMarkAllAsRead }) => {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const prevUnreadCount = useRef(0);
  const [animationClass, setAnimationClass] = useState('');
  
  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    if (unreadCount > prevUnreadCount.current) {
        setAnimationClass('bell-jiggle');
        const timer = setTimeout(() => setAnimationClass(''), 600); // Animation duration
        return () => clearTimeout(timer);
    }
    prevUnreadCount.current = unreadCount;
  }, [unreadCount]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);
  
  const handleBellClick = () => {
    setIsOpen(!isOpen);
  }

  return (
    <div className="relative" ref={wrapperRef}>
      <button 
        onClick={handleBellClick}
        className={`relative p-2.5 text-slate-500 hover:text-slate-700 rounded-full hover:bg-slate-100 transition-colors ${animationClass}`}
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 block h-4 w-4 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center font-bold ring-2 ring-white">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border border-slate-200 z-50 animate-in fade-in duration-200">
          <div className="px-4 py-3 border-b border-slate-100 flex justify-between items-center">
            <h4 className="font-bold text-slate-700 text-sm">Thông Báo</h4>
            {unreadCount > 0 && (
                 <button onClick={() => { onMarkAllAsRead(); }} className="text-blue-600 hover:underline text-xs font-semibold">Đánh dấu đã đọc</button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto custom-scrollbar">
            {notifications.length > 0 ? (
              notifications.map(n => (
                <div 
                  key={n.id}
                  onClick={() => {
                    onNotificationClick(n);
                    setIsOpen(false);
                  }}
                  className={`flex items-start gap-3 p-4 border-b border-slate-100 last:border-0 hover:bg-sky-50 cursor-pointer transition-colors ${!n.read ? 'bg-sky-50/50' : ''}`}
                >
                  <div className="w-8 h-8 rounded-full bg-sky-100 flex items-center justify-center text-sky-600 shrink-0 mt-1">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <p className={`text-sm text-slate-800 ${!n.read ? 'font-semibold' : ''}`}>{n.message}</p>
                    <p className="text-xs text-slate-600 truncate">{n.context}</p>
                    <time className="text-xs text-sky-500 mt-1">{formatTimeAgo(n.timestamp)}</time>
                  </div>
                  {!n.read && (
                      <div className="w-2.5 h-2.5 rounded-full bg-sky-500 shrink-0 mt-1.5 border-2 border-white ring-1 ring-sky-500"></div>
                  )}
                </div>
              ))
            ) : (
              <div className="text-center py-10 px-4">
                <CheckCircle className="mx-auto w-12 h-12 text-emerald-400" />
                <p className="mt-2 text-sm font-semibold text-slate-700">Tuyệt vời!</p>
                <p className="text-xs text-slate-500">Bạn không có thông báo mới.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};