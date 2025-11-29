 const buyButton = document.getElementById('buyButton');
        const progressBar = document.getElementById('progressBar');
        let progress = 0;
        let intervalId;

        buyButton.addEventListener('click', () => {
            if(intervalId) return; 
            progress = 0;
            progressBar.style.width = '0%';
            progressBar.textContent = '0%';
            intervalId = setInterval(() => {
                if(progress >= 100) {
                    clearInterval(intervalId);
                    intervalId = null;
                } else {
                    progress += 1;
                    progressBar.style.width = progress + '%';
                    progressBar.textContent = progress + '%';
                }
            }, 50);
        });