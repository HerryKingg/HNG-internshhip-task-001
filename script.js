document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const checkbox = document.querySelector('[data-testid="test-todo-complete-toggle"]');
    const card = document.querySelector('[data-testid="test-todo-card"]');
    const statusLabel = document.querySelector('[data-testid="test-todo-status"]');
    const timeRemainingEl = document.querySelector('[data-testid="test-todo-time-remaining"]');
    const editBtn = document.querySelector('[data-testid="test-todo-edit-button"]');
    const deleteBtn = document.querySelector('[data-testid="test-todo-delete-button"]');
    const dueDateEl = document.querySelector('[data-testid="test-todo-due-date"]');

    // Parse the due date from the datetime attribute
    const dueDate = new Date(dueDateEl.getAttribute('datetime'));

    // Update time remaining text
    const updateTimeRemaining = () => {
        const now = new Date();
        const diffMs = dueDate - now;
        
        // Reset custom styles if re-calculating to normal state
        timeRemainingEl.style.color = '';
        timeRemainingEl.style.backgroundColor = '';
        timeRemainingEl.style.borderColor = '';

        if (diffMs <= 0) {
            const overdueHrs = Math.abs(Math.floor(diffMs / (1000 * 60 * 60)));
            if (overdueHrs === 0) {
                const overdueMins = Math.abs(Math.floor(diffMs / (1000 * 60)));
                timeRemainingEl.textContent = overdueMins === 0 ? "Due now!" : `Overdue by ${overdueMins} min${overdueMins > 1 ? 's' : ''}`;
            } else if (overdueHrs < 24) {
                timeRemainingEl.textContent = `Overdue by ${overdueHrs} hour${overdueHrs > 1 ? 's' : ''}`;
            } else {
                const overdueDays = Math.floor(overdueHrs / 24);
                timeRemainingEl.textContent = `Overdue by ${overdueDays} day${overdueDays > 1 ? 's' : ''}`;
            }
            timeRemainingEl.style.color = 'var(--danger)';
            timeRemainingEl.style.backgroundColor = 'var(--danger-bg)';
            timeRemainingEl.style.borderColor = 'rgba(239, 68, 68, 0.2)';
            return;
        }

        const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        
        if (days > 1) {
            timeRemainingEl.textContent = `Due in ${days} days`;
        } else if (days === 1) {
            timeRemainingEl.textContent = "Due tomorrow";
        } else if (hours > 0) {
            timeRemainingEl.textContent = `Due in ${hours} hour${hours > 1 ? 's' : ''}`;
        } else {
            const mins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
            timeRemainingEl.textContent = mins === 0 ? "Due now!" : `Due in ${mins} min${mins > 1 ? 's' : ''}`;
        }
    };

    // Initial call and set interval (every 30 seconds)
    updateTimeRemaining();
    setInterval(updateTimeRemaining, 30000);

    // Complete toggle behavior
    checkbox.addEventListener('change', (e) => {
        const isComplete = e.target.checked;
        
        if (isComplete) {
            card.classList.add('completed');
            statusLabel.textContent = 'Done';
            statusLabel.classList.remove('status-pending');
            statusLabel.classList.add('status-done');
        } else {
            card.classList.remove('completed');
            statusLabel.textContent = 'Pending';
            statusLabel.classList.remove('status-done');
            statusLabel.classList.add('status-pending');
        }
    });

    // Button dummy behaviors
    editBtn.addEventListener('click', () => {
        console.log("edit clicked");
    });

    deleteBtn.addEventListener('click', () => {
        alert("Delete clicked");
    });
});
