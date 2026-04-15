document.addEventListener('DOMContentLoaded', () => {
    const card = document.querySelector('[data-testid="test-todo-card"]');
    const titleEl = document.querySelector('[data-testid="test-todo-title"]');
    const descriptionEl = document.querySelector('[data-testid="test-todo-description"]');
    const priorityBadge = document.querySelector('[data-testid="test-todo-priority"]');
    const statusLabel = document.querySelector('[data-testid="test-todo-status"]');
    const priorityIndicator = document.querySelector('[data-testid="test-todo-priority-indicator"]');
    const timeRemainingEl = document.querySelector('[data-testid="test-todo-time-remaining"]');
    const overdueIndicator = document.querySelector('[data-testid="test-todo-overdue-indicator"]');
    const dueDateEl = document.querySelector('[data-testid="test-todo-due-date"]');
    const checkbox = document.querySelector('[data-testid="test-todo-complete-toggle"]');
    const statusSelect = document.querySelector('[data-testid="test-todo-status-control"]');
    const expandToggle = document.querySelector('[data-testid="test-todo-expand-toggle"]');
    const collapsibleSection = document.querySelector('[data-testid="test-todo-collapsible-section"]');
    const editBtn = document.querySelector('[data-testid="test-todo-edit-button"]');
    const deleteBtn = document.querySelector('[data-testid="test-todo-delete-button"]');
    const editForm = document.querySelector('[data-testid="test-todo-edit-form"]');
    const titleInput = document.querySelector('[data-testid="test-todo-edit-title-input"]');
    const descriptionInput = document.querySelector('[data-testid="test-todo-edit-description-input"]');
    const prioritySelect = document.querySelector('[data-testid="test-todo-edit-priority-select"]');
    const dueDateInput = document.querySelector('[data-testid="test-todo-edit-due-date-input"]');
    const saveButton = document.querySelector('[data-testid="test-todo-save-button"]');
    const cancelButton = document.querySelector('[data-testid="test-todo-cancel-button"]');

    const collapseThreshold = 140;
    let intervalId = null;
    let activeState = {
        title: titleEl.textContent.trim(),
        description: descriptionEl.textContent.trim(),
        priority: priorityBadge.textContent.trim(),
        status: statusLabel.textContent.trim(),
        dueDate: new Date(dueDateEl.getAttribute('datetime')),
        expanded: descriptionEl.textContent.trim().length <= collapseThreshold,
    };
    let previousState = null;

    const formatDateDisplay = (date) => {
        return `Due ${date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`;
    };

    const setCardStatus = (status) => {
        activeState.status = status;
        statusLabel.textContent = status;
        statusSelect.value = status;
        card.classList.remove('status-pending', 'status-in-progress', 'status-done');
        card.classList.add(`status-${status.toLowerCase().replace(' ', '-')}`);
        statusLabel.classList.remove('status-pending', 'status-in-progress', 'status-done');
        statusLabel.classList.add(`status-${status.toLowerCase().replace(' ', '-')}`);
        if (status === 'Done') {
            card.classList.add('completed');
            checkbox.checked = true;
        } else {
            card.classList.remove('completed');
            checkbox.checked = false;
        }

        if (status === 'In Progress') {
            card.classList.add('status-in-progress');
        } else {
            card.classList.remove('status-in-progress');
        }

        updateTimeRemaining();
    };

    const setCardPriority = (priority) => {
        activeState.priority = priority;
        priorityBadge.textContent = priority;
        priorityBadge.classList.remove('priority-low', 'priority-medium', 'priority-high');
        card.classList.remove('priority-low', 'priority-medium', 'priority-high');
        const priorityClass = `priority-${priority.toLowerCase()}`;
        priorityBadge.classList.add(priorityClass);
        card.classList.add(priorityClass);
    };

    const setCardContents = () => {
        titleEl.textContent = activeState.title;
        descriptionEl.textContent = activeState.description;
        dueDateEl.textContent = formatDateDisplay(activeState.dueDate);
        dueDateEl.setAttribute('datetime', activeState.dueDate.toISOString());
        setCardPriority(activeState.priority);
        setCardStatus(activeState.status);
        updateDescriptionCollapsed();
        startTimer();
    };

    const getTimeLabel = () => {
        const now = new Date();
        const diffMs = activeState.dueDate - now;

        if (activeState.status === 'Done') {
            return { text: 'Completed', variant: 'completed' };
        }

        if (diffMs <= 0) {
            const diffMinutes = Math.abs(Math.floor(diffMs / (1000 * 60)));
            const diffHours = Math.abs(Math.floor(diffMs / (1000 * 60 * 60)));
            const diffDays = Math.abs(Math.floor(diffMs / (1000 * 60 * 60 * 24)));

            if (diffMinutes < 60) {
                return { text: `Overdue by ${diffMinutes} minute${diffMinutes !== 1 ? 's' : ''}`, variant: 'overdue' };
            }

            if (diffHours < 24) {
                return { text: `Overdue by ${diffHours} hour${diffHours !== 1 ? 's' : ''}`, variant: 'overdue' };
            }

            return { text: `Overdue by ${diffDays} day${diffDays !== 1 ? 's' : ''}`, variant: 'overdue' };
        }

        const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

        if (days > 1) {
            return { text: `Due in ${days} days`, variant: 'normal' };
        }

        if (days === 1) {
            return { text: 'Due in 1 day', variant: 'normal' };
        }

        if (hours > 0) {
            return { text: `Due in ${hours} hour${hours !== 1 ? 's' : ''}`, variant: 'normal' };
        }

        return { text: `Due in ${minutes} minute${minutes !== 1 ? 's' : ''}`, variant: 'normal' };
    };

    const updateTimeRemaining = () => {
        const { text, variant } = getTimeLabel();
        timeRemainingEl.textContent = text;
        timeRemainingEl.classList.toggle('overdue', variant === 'overdue');
        timeRemainingEl.classList.toggle('completed', variant === 'completed');
        overdueIndicator.hidden = variant !== 'overdue';
        card.classList.toggle('overdue', variant === 'overdue');
    };

    const startTimer = () => {
        if (intervalId) {
            clearInterval(intervalId);
        }
        updateTimeRemaining();
        if (activeState.status !== 'Done') {
            intervalId = setInterval(updateTimeRemaining, 30000);
        }
    };

    const updateDescriptionCollapsed = () => {
        const shouldCollapse = activeState.description.length > collapseThreshold;
        if (!shouldCollapse) {
            expandToggle.hidden = true;
            collapsibleSection.classList.remove('collapsed');
            expandToggle.setAttribute('aria-expanded', 'true');
            return;
        }

        expandToggle.hidden = false;
        collapsibleSection.classList.toggle('collapsed', !activeState.expanded);
        expandToggle.textContent = activeState.expanded ? 'Collapse' : 'Expand';
        expandToggle.setAttribute('aria-expanded', `${activeState.expanded}`);
    };

    const openEditForm = () => {
        previousState = { ...activeState };
        titleInput.value = activeState.title;
        descriptionInput.value = activeState.description;
        prioritySelect.value = activeState.priority;
        dueDateInput.value = activeState.dueDate.toISOString().slice(0, 10);
        editForm.classList.remove('hidden');
        editBtn.disabled = true;
        titleInput.focus();
    };

    const closeEditForm = () => {
        editForm.classList.add('hidden');
        editBtn.disabled = false;
        editBtn.focus();
    };

    const cancelEdit = () => {
        if (previousState) {
            activeState = { ...previousState };
            setCardContents();
        }
        closeEditForm();
    };

    const saveEdit = () => {
        const selectedDate = new Date(dueDateInput.value + 'T12:00:00');
        activeState.title = titleInput.value.trim() || 'Untitled task';
        activeState.description = descriptionInput.value.trim() || 'No description provided.';
        activeState.priority = prioritySelect.value;
        activeState.dueDate = selectedDate;
        activeState.expanded = activeState.description.length <= collapseThreshold;
        setCardContents();
        closeEditForm();
    };

    const setStatusFromControl = (status) => {
        if (status === 'Done') {
            setCardStatus('Done');
            checkbox.checked = true;
            return;
        }

        if (checkbox.checked) {
            checkbox.checked = false;
        }

        setCardStatus(status);
    };

    checkbox.addEventListener('change', (event) => {
        if (event.target.checked) {
            setCardStatus('Done');
        } else {
            setCardStatus('Pending');
        }
    });

    statusSelect.addEventListener('change', (event) => {
        setStatusFromControl(event.target.value);
    });

    expandToggle.addEventListener('click', () => {
        activeState.expanded = !activeState.expanded;
        updateDescriptionCollapsed();
    });

    editBtn.addEventListener('click', openEditForm);
    cancelButton.addEventListener('click', cancelEdit);
    saveButton.addEventListener('click', saveEdit);
    deleteBtn.addEventListener('click', () => {
        alert('Delete clicked');
    });

    editForm.addEventListener('keydown', (event) => {
        if (event.key !== 'Tab') {
            return;
        }

        const focusableElements = Array.from(editForm.querySelectorAll('button, input, select, textarea')).filter((el) => !el.disabled);
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (!event.shiftKey && document.activeElement === lastElement) {
            event.preventDefault();
            firstElement.focus();
        }

        if (event.shiftKey && document.activeElement === firstElement) {
            event.preventDefault();
            lastElement.focus();
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !editForm.classList.contains('hidden')) {
            cancelEdit();
        }
    });

    setCardContents();
});
