class VoiceCommandApp {
    constructor() {
        this.recognition = null;
        this.isListening = false;
        this.initElements();
        this.initSpeechRecognition();
        this.bindEvents();
    }

    initElements() {
        this.startBtn = document.getElementById('startBtn');
        this.stopBtn = document.getElementById('stopBtn');
        this.status = document.getElementById('status');
        this.indicator = document.getElementById('indicator');
        this.transcript = document.getElementById('transcript');
        this.response = document.getElementById('response');
    }

    initSpeechRecognition() {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            this.showError('Trình duyệt không hỗ trợ nhận diện giọng nói');
            return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        this.recognition = new SpeechRecognition();
        
        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        this.recognition.lang = 'vi-VN';

        this.recognition.onstart = () => {
            this.isListening = true;
            this.updateUI();
        };

        this.recognition.onresult = (event) => {
            let finalTranscript = '';
            let interimTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    finalTranscript += transcript;
                } else {
                    interimTranscript += transcript;
                }
            }

            this.transcript.innerHTML = finalTranscript + 
                '<span style="color: #999;">' + interimTranscript + '</span>';

            if (finalTranscript) {
                this.processCommand(finalTranscript.trim().toLowerCase());
            }
        };

        this.recognition.onerror = (event) => {
            this.showError('Lỗi nhận diện: ' + event.error);
            this.stopListening();
        };

        this.recognition.onend = () => {
            this.isListening = false;
            this.updateUI();
        };
    }

    bindEvents() {
        this.startBtn.addEventListener('click', () => this.startListening());
        this.stopBtn.addEventListener('click', () => this.stopListening());
    }

    startListening() {
        if (!this.recognition) {
            this.showError('Nhận diện giọng nói không khả dụng');
            return;
        }

        try {
            this.recognition.start();
            this.showResponse('Đang nghe...');
        } catch (error) {
            this.showError('Không thể bắt đầu nhận diện');
        }
    }

    stopListening() {
        if (this.recognition && this.isListening) {
            this.recognition.stop();
            this.showResponse('Đã dừng nghe');
        }
    }

    updateUI() {
        if (this.isListening) {
            this.status.textContent = 'Đang nghe...';
            this.indicator.classList.add('active');
            this.startBtn.disabled = true;
            this.stopBtn.disabled = false;
        } else {
            this.status.textContent = 'Nhấn để bắt đầu nghe';
            this.indicator.classList.remove('active');
            this.startBtn.disabled = false;
            this.stopBtn.disabled = true;
        }
    }

    processCommand(command) {
        console.log('Lệnh nhận được:', command);
        
        // Xin chào
        if (command.includes('xin chào') || command.includes('hello')) {
            this.showResponse('Xin chào! Tôi có thể giúp gì cho bạn?');
        }
        
        // Mở website
        else if (command.includes('mở google')) {
            this.showResponse('Đang mở Google...');
            window.open('https://google.com', '_blank');
        }
        
        else if (command.includes('mở youtube')) {
            this.showResponse('Đang mở YouTube...');
            window.open('https://youtube.com', '_blank');
        }
        
        // Thời gian
        else if (command.includes('thời gian') || command.includes('mấy giờ')) {
            const now = new Date();
            const time = now.toLocaleTimeString('vi-VN');
            this.showResponse(`Bây giờ là ${time}`);
        }
        
        // Ngày tháng
        else if (command.includes('ngày hôm nay') || command.includes('hôm nay')) {
            const now = new Date();
            const date = now.toLocaleDateString('vi-VN', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
            this.showResponse(`Hôm nay là ${date}`);
        }
        
        // Tính toán đơn giản
        else if (command.includes('tính')) {
            this.handleCalculation(command);
        }
        
        // Đổi màu nền
        else if (command.includes('đổi màu')) {
            this.changeBackgroundColor();
            this.showResponse('Đã đổi màu nền!');
        }
        
        // Xóa màn hình
        else if (command.includes('xóa màn hình') || command.includes('clear')) {
            this.clearScreen();
            this.showResponse('Đã xóa màn hình');
        }
        
        // Lệnh không nhận diện được
        else {
            this.showResponse('Xin lỗi, tôi không hiểu lệnh này. Vui lòng thử lại.');
        }
    }

    handleCalculation(command) {
        // Tìm các số trong lệnh
        const numbers = command.match(/\d+/g);
        if (!numbers || numbers.length < 2) {
            this.showResponse('Vui lòng nói rõ hai số cần tính');
            return;
        }

        const num1 = parseInt(numbers[0]);
        const num2 = parseInt(numbers[1]);
        let result;

        if (command.includes('cộng') || command.includes('plus')) {
            result = num1 + num2;
            this.showResponse(`${num1} cộng ${num2} bằng ${result}`);
        } else if (command.includes('trừ') || command.includes('minus')) {
            result = num1 - num2;
            this.showResponse(`${num1} trừ ${num2} bằng ${result}`);
        } else if (command.includes('nhân') || command.includes('multiply')) {
            result = num1 * num2;
            this.showResponse(`${num1} nhân ${num2} bằng ${result}`);
        } else if (command.includes('chia') || command.includes('divide')) {
            if (num2 === 0) {
                this.showResponse('Không thể chia cho 0');
                return;
            }
            result = num1 / num2;
            this.showResponse(`${num1} chia ${num2} bằng ${result}`);
        } else {
            this.showResponse('Vui lòng nói rõ phép tính (cộng, trừ, nhân, chia)');
        }
    }

    changeBackgroundColor() {
        const colors = [
            'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
            'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
            'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
            'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
            'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)'
        ];
        
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        document.body.style.background = randomColor;
    }

    clearScreen() {
        this.transcript.innerHTML = '';
        this.response.innerHTML = '';
    }

    showResponse(message) {
        this.response.innerHTML = message;
        
        // Text-to-speech (nếu trình duyệt hỗ trợ)
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(message);
            utterance.lang = 'vi-VN';
            utterance.rate = 0.8;
            speechSynthesis.speak(utterance);
        }
    }

    showError(message) {
        this.response.innerHTML = `<span style="color: #e74c3c;">❌ ${message}</span>`;
    }
}

// Khởi tạo ứng dụng khi trang web được tải
document.addEventListener('DOMContentLoaded', () => {
    new VoiceCommandApp();
});