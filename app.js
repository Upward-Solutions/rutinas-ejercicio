document.addEventListener('DOMContentLoaded', () => {
    // Referencias a elementos del DOM
    const exerciseModal = document.getElementById('exerciseModal');
    const routineModal = document.getElementById('routineModal');
    const editExerciseModal = document.getElementById('editExerciseModal');
    const editRoutineModal = document.getElementById('editRoutineModal');
    const executionModal = document.getElementById('executionModal');
    const openExerciseModalBtn = document.getElementById('openExerciseModalBtn');
    const openRoutineModalBtn = document.getElementById('openRoutineModalBtn');
    const closeButtons = document.querySelectorAll('.close-button');
    const exerciseForm = document.getElementById('exerciseForm');
    const routineForm = document.getElementById('routineForm');
    const editExerciseForm = document.getElementById('editExerciseForm');
    const editRoutineForm = document.getElementById('editRoutineForm');
    const exercisesList = document.getElementById('exercisesList');
    const routinesList = document.getElementById('routinesList');
    
    // Variables para almacenar datos
    let exercises = [];
    let routines = [];
    let draggedExercise = null;
    let currentRoutineExecution = null;
    let currentExerciseIndex = 0;
    let timerInterval = null;
    
    // Funciones para manejar los modales
    function openModal(modal) {
        modal.classList.add('show');
    }
    
    function closeModal(modal) {
        modal.classList.remove('show');
    }
    
    // Event listeners para abrir/cerrar los modales
    openExerciseModalBtn.addEventListener('click', () => openModal(exerciseModal));
    openRoutineModalBtn.addEventListener('click', () => openModal(routineModal));
    
    closeButtons.forEach(button => {
        button.addEventListener('click', () => {
            const modal = button.closest('.modal');
            if (modal === executionModal) {
                finishRoutine();
            } else {
                closeModal(modal);
            }
        });
    });
    
    // Cerrar los modales si se hace clic fuera del contenido
    window.addEventListener('click', (event) => {
        if (event.target === exerciseModal) {
            closeModal(exerciseModal);
        } else if (event.target === routineModal) {
            closeModal(routineModal);
        } else if (event.target === executionModal) {
            finishRoutine();
        }
    });
    
    // Manejar el envío del formulario de ejercicio
    exerciseForm.addEventListener('submit', (event) => {
        event.preventDefault();
        
        // Obtener valores del formulario
        const name = document.getElementById('exerciseName').value;
        const durationMin = document.getElementById('durationMinutes').value;
        const durationSec = document.getElementById('durationSeconds').value;
        const restMin = document.getElementById('restMinutes').value;
        const restSec = document.getElementById('restSeconds').value;
        
        // Crear un objeto con los datos del ejercicio
        const exercise = {
            id: Date.now().toString(),
            name,
            duration: {
                minutes: parseInt(durationMin),
                seconds: parseInt(durationSec)
            },
            rest: {
                minutes: parseInt(restMin),
                seconds: parseInt(restSec)
            },
            routineId: null, // Null significa que no está asignado a ninguna rutina
            createdAt: new Date()
        };
        
        // Guardar el ejercicio
        saveExercise(exercise);
        
        // Mostrar el ejercicio creado
        displayExercise(exercise);
        
        // Cerrar el modal y resetear el formulario
        closeModal(exerciseModal);
        exerciseForm.reset();
    });
    
    // Manejar el envío del formulario de rutina
    routineForm.addEventListener('submit', (event) => {
        event.preventDefault();
        
        // Obtener valores del formulario
        const name = document.getElementById('routineName').value;
        const description = document.getElementById('routineDescription').value;
        
        // Crear un objeto con los datos de la rutina
        const routine = {
            id: Date.now().toString(),
            name,
            description,
            repetitions: parseInt(document.getElementById('routineRepetitions').value) || 1,
            exercises: [],
            createdAt: new Date()
        };
        
        // Guardar la rutina
        saveRoutine(routine);
        
        // Mostrar la rutina creada
        displayRoutine(routine);
        
        // Cerrar el modal y resetear el formulario
        closeModal(routineModal);
        routineForm.reset();
    });
    
    // Manejar el envío del formulario de edición de ejercicio
    editExerciseForm.addEventListener('submit', (event) => {
        event.preventDefault();
        
        // Obtener valores del formulario
        const id = document.getElementById('editExerciseId').value;
        const name = document.getElementById('editExerciseName').value;
        const durationMin = document.getElementById('editDurationMinutes').value;
        const durationSec = document.getElementById('editDurationSeconds').value;
        const restMin = document.getElementById('editRestMinutes').value;
        const restSec = document.getElementById('editRestSeconds').value;
        
        // Encontrar el ejercicio
        const exercise = exercises.find(ex => ex.id === id);
        if (!exercise) return;
        
        // Actualizar los datos del ejercicio
        exercise.name = name;
        exercise.duration = {
            minutes: parseInt(durationMin),
            seconds: parseInt(durationSec)
        };
        exercise.rest = {
            minutes: parseInt(restMin),
            seconds: parseInt(restSec)
        };
        
        // Guardar los cambios
        localStorage.setItem('exercises', JSON.stringify(exercises));
        
        // Actualizar la interfaz
        refreshUI();
        
        // Cerrar el modal y resetear el formulario
        closeModal(editExerciseModal);
        editExerciseForm.reset();
    });
    
    // Manejar el envío del formulario de edición de rutina
    editRoutineForm.addEventListener('submit', (event) => {
        event.preventDefault();
        
        // Obtener valores del formulario
        const id = document.getElementById('editRoutineId').value;
        const name = document.getElementById('editRoutineName').value;
        const description = document.getElementById('editRoutineDescription').value;
        const repetitions = parseInt(document.getElementById('editRoutineRepetitions').value) || 1;
        
        // Encontrar la rutina y actualizarla
        const routineIndex = routines.findIndex(r => r.id === id);
        if (routineIndex !== -1) {
            routines[routineIndex].name = name;
            routines[routineIndex].description = description;
            routines[routineIndex].repetitions = repetitions;
            
            // Guardar los cambios
            localStorage.setItem('routines', JSON.stringify(routines));
        }
        // Actualizar la interfaz
        refreshUI();
        
        // Cerrar el modal y resetear el formulario
        closeModal(editRoutineModal);
        editRoutineForm.reset();
    });
    
    // Función para guardar el ejercicio en localStorage
    function saveExercise(exercise) {
        // Agregar el nuevo ejercicio al array
        exercises.push(exercise);
        
        // Guardar en localStorage
        localStorage.setItem('exercises', JSON.stringify(exercises));
    }
    
    // Función para guardar la rutina en localStorage
    function saveRoutine(routine) {
        // Agregar la nueva rutina al array
        routines.push(routine);
        
        // Guardar en localStorage
        localStorage.setItem('routines', JSON.stringify(routines));
    }
    
    // Función para mostrar un ejercicio
    function displayExercise(exercise) {
        // Crear un elemento para mostrar el ejercicio
        const exerciseElement = document.createElement('div');
        exerciseElement.className = 'exercise-item';
        exerciseElement.id = `exercise-${exercise.id}`;
        exerciseElement.draggable = true;
        
        // Formatear la duración y el descanso
        const durationFormatted = `${exercise.duration.minutes.toString().padStart(2, '0')}:${exercise.duration.seconds.toString().padStart(2, '0')}`;
        const restFormatted = `${exercise.rest.minutes.toString().padStart(2, '0')}:${exercise.rest.seconds.toString().padStart(2, '0')}`;
        
        // Crear el contenido HTML
        exerciseElement.innerHTML = `
            <div class="exercise-header">
                <h3>${exercise.name}</h3>
                <div class="exercise-actions">
                    <button class="action-icon edit-btn" title="Editar" data-id="${exercise.id}">✏️</button>
                    <button class="action-icon duplicate-btn" title="Duplicar" data-id="${exercise.id}">🔄</button>
                    <button class="action-icon delete-btn" title="Eliminar" data-id="${exercise.id}">🗑️</button>
                </div>
            </div>
            <p>Duración: ${durationFormatted}</p>
            <p>Descanso: ${restFormatted}</p>
        `;
        
        // Agregar eventos de drag-and-drop
        exerciseElement.addEventListener('dragstart', (e) => {
            draggedExercise = exercise;
            exerciseElement.classList.add('dragging');
            e.dataTransfer.setData('text/plain', exercise.id);
        });
        
        exerciseElement.addEventListener('dragend', () => {
            exerciseElement.classList.remove('dragging');
        });
        
        // Agregar event listeners para los botones de acción
        const editBtn = exerciseElement.querySelector('.edit-btn');
        const duplicateBtn = exerciseElement.querySelector('.duplicate-btn');
        const deleteBtn = exerciseElement.querySelector('.delete-btn');
        
        editBtn.addEventListener('click', () => editExercise(exercise.id));
        duplicateBtn.addEventListener('click', () => duplicateExercise(exercise.id));
        deleteBtn.addEventListener('click', () => deleteExercise(exercise.id));
        
        // Agregar al DOM (en la lista de ejercicios o en su rutina correspondiente)
        if (exercise.routineId) {
            // Buscar el contenedor de la rutina
            const routineContainer = document.querySelector(`#routine-${exercise.routineId} .routine-container`);
            if (routineContainer) {
                routineContainer.appendChild(exerciseElement);
            } else {
                // Si no se encuentra la rutina, mostrar en la lista general
                exercisesList.appendChild(exerciseElement);
            }
        } else {
            // Si no tiene rutina asignada, mostrar en la lista general
            exercisesList.appendChild(exerciseElement);
        }
    }
    
    // Función para mostrar una rutina
    function displayRoutine(routine) {
        // Crear un elemento para mostrar la rutina
        const routineElement = document.createElement('div');
        routineElement.className = 'routine-item';
        routineElement.id = `routine-${routine.id}`;
        
        // Asegurarse de que routine.exercises existe y es un array
        if (!routine.exercises || !Array.isArray(routine.exercises)) {
            routine.exercises = [];
        }
        
        // Contar ejercicios en la rutina
        const exerciseCount = routine.exercises.length;
        
        // Crear el contenido HTML
        routineElement.innerHTML = `
            <div class="routine-header">
                <h3>
                    ${routine.name}
                    <span class="exercise-count">${exerciseCount}</span>
                </h3>
                <div class="routine-actions">
                    <button class="execute-btn" title="Ejecutar rutina" data-id="${routine.id}">▶️ Ejecutar</button>
                    <button class="action-icon edit-btn" title="Editar" data-id="${routine.id}">✏️</button>
                    <button class="action-icon duplicate-btn" title="Duplicar" data-id="${routine.id}">🔄</button>
                    <button class="action-icon delete-btn" title="Eliminar" data-id="${routine.id}">🗑️</button>
                </div>
            </div>
            <p class="description">${routine.description}</p>
            <div class="routine-container" data-routine-id="${routine.id}"></div>
        `;
        
        // Agregar event listeners para los botones de acción
        const executeBtn = routineElement.querySelector('.execute-btn');
        const editBtn = routineElement.querySelector('.edit-btn');
        const duplicateBtn = routineElement.querySelector('.duplicate-btn');
        const deleteBtn = routineElement.querySelector('.delete-btn');
        
        executeBtn.addEventListener('click', () => executeRoutine(routine.id));
        editBtn.addEventListener('click', () => editRoutine(routine.id));
        duplicateBtn.addEventListener('click', () => duplicateRoutine(routine.id));
        deleteBtn.addEventListener('click', () => deleteRoutine(routine.id));
        
        // Configurar el contenedor de la rutina para aceptar ejercicios arrastrados
        const container = routineElement.querySelector('.routine-container');
        
        // Asegurarse de que el contenedor exista
        if (container) {
            // Agregar atributo para facilitar el drop
            container.setAttribute('ondragover', 'event.preventDefault()'); 
            container.setAttribute('ondrop', 'handleDrop(event, "' + routine.id + '")');
            
            // Agregar listeners de eventos para efectos visuales
            container.addEventListener('dragover', (e) => {
                e.preventDefault();
                container.classList.add('drop-zone');
            });
            
            container.addEventListener('dragleave', () => {
                container.classList.remove('drop-zone');
            });
            
            container.addEventListener('drop', (e) => {
                e.preventDefault();
                container.classList.remove('drop-zone');
                
                const exerciseId = e.dataTransfer.getData('text/plain');
                handleDrop(exerciseId, routine.id);
            });
        }
        
        // Agregar al DOM
        routinesList.appendChild(routineElement);
        
        // Mostrar los ejercicios que ya están en esta rutina
        routine.exercises.forEach(exerciseId => {
            const exercise = exercises.find(ex => ex.id === exerciseId);
            if (exercise) {
                displayExercise(exercise);
            }
        });
    }
    
    // Función para manejar el drop de un ejercicio
    function handleDrop(exerciseId, routineId) {
        // Encontrar el ejercicio
        const exercise = exercises.find(ex => ex.id === exerciseId);
        if (!exercise) return;
        
        // Si el ejercicio ya estaba en una rutina, quitarlo
        if (exercise.routineId) {
            const oldRoutine = routines.find(r => r.id === exercise.routineId);
            if (oldRoutine) {
                // Asegurarse de que oldRoutine.exercises existe y es un array
                if (!oldRoutine.exercises || !Array.isArray(oldRoutine.exercises)) {
                    oldRoutine.exercises = [];
                }
                
                oldRoutine.exercises = oldRoutine.exercises.filter(id => id !== exercise.id);
                updateRoutineExerciseCount(oldRoutine);
            }
        }
        
        // Actualizar el ejercicio con la nueva rutina
        exercise.routineId = routineId;
        
        // Si se soltó en una rutina, agregar el ejercicio a esa rutina
        if (routineId) {
            const routine = routines.find(r => r.id === routineId);
            if (routine) {
                // Asegurarse de que routine.exercises existe y es un array
                if (!routine.exercises || !Array.isArray(routine.exercises)) {
                    routine.exercises = [];
                }
                
                if (!routine.exercises.includes(exercise.id)) {
                    routine.exercises.push(exercise.id);
                    updateRoutineExerciseCount(routine);
                }
            }
        }
        
        // Guardar los cambios
        localStorage.setItem('exercises', JSON.stringify(exercises));
        localStorage.setItem('routines', JSON.stringify(routines));
        
        // Mover el elemento en el DOM en lugar de redibujar toda la interfaz
        moveExerciseElement(exercise);
    }
    
    // Función para actualizar el contador de ejercicios de una rutina
    function updateRoutineExerciseCount(routine) {
        const countElement = document.querySelector(`#routine-${routine.id} .exercise-count`);
        if (countElement) {
            countElement.textContent = routine.exercises.length;
        }
    }
    
    // Función para mover un elemento de ejercicio en el DOM
    function moveExerciseElement(exercise) {
        // Buscar el elemento del ejercicio en el DOM
        const exerciseElement = document.getElementById(`exercise-${exercise.id}`);
        if (!exerciseElement) return;
        
        // Determinar dónde debe estar el elemento
        if (exercise.routineId) {
            // Debe estar en una rutina
            const routineContainer = document.querySelector(`#routine-${exercise.routineId} .routine-container`);
            if (routineContainer) {
                routineContainer.appendChild(exerciseElement);
            }
        } else {
            // Debe estar en la lista general de ejercicios
            exercisesList.appendChild(exerciseElement);
        }
    }
    
    // Función para refrescar toda la interfaz
    function refreshUI() {
        // Limpiar las listas
        exercisesList.innerHTML = '';
        routinesList.innerHTML = '';
        
        // Mostrar las rutinas
        routines.forEach(routine => displayRoutine(routine));
        
        // Mostrar los ejercicios que no están en ninguna rutina
        const unassignedExercises = exercises.filter(ex => !ex.routineId);
        unassignedExercises.forEach(exercise => displayExercise(exercise));
    }
    
    // Función para editar un ejercicio
    function editExercise(exerciseId) {
        // Encontrar el ejercicio
        const exercise = exercises.find(ex => ex.id === exerciseId);
        if (!exercise) return;
        
        // Llenar el formulario con los datos del ejercicio
        document.getElementById('editExerciseId').value = exercise.id;
        document.getElementById('editExerciseName').value = exercise.name;
        document.getElementById('editDurationMinutes').value = exercise.duration.minutes;
        document.getElementById('editDurationSeconds').value = exercise.duration.seconds;
        document.getElementById('editRestMinutes').value = exercise.rest.minutes;
        document.getElementById('editRestSeconds').value = exercise.rest.seconds;
        
        // Mostrar el modal
        openModal(editExerciseModal);
    }
    
    // Función para editar una rutina
    function editRoutine(routineId) {
        // Encontrar la rutina
        const routine = routines.find(r => r.id === routineId);
        if (!routine) return;
        
        // Llenar el formulario con los datos de la rutina
        document.getElementById('editRoutineId').value = routine.id;
        document.getElementById('editRoutineName').value = routine.name;
        document.getElementById('editRoutineDescription').value = routine.description;
        document.getElementById('editRoutineRepetitions').value = routine.repetitions || 1;
        
        // Mostrar el modal
        openModal(editRoutineModal);
    }
    
    // Función para eliminar un ejercicio
    function deleteExercise(exerciseId) {
        // Confirmar la eliminación
        if (!confirm('¿Estás seguro de que deseas eliminar este ejercicio?')) return;
        
        // Encontrar el ejercicio
        const exerciseIndex = exercises.findIndex(ex => ex.id === exerciseId);
        if (exerciseIndex === -1) return;
        
        // Si el ejercicio estaba en una rutina, quitarlo
        const exercise = exercises[exerciseIndex];
        if (exercise.routineId) {
            const routine = routines.find(r => r.id === exercise.routineId);
            if (routine) {
                // Asegurarse de que routine.exercises existe y es un array
                if (!routine.exercises || !Array.isArray(routine.exercises)) {
                    routine.exercises = [];
                }
                
                routine.exercises = routine.exercises.filter(id => id !== exerciseId);
                updateRoutineExerciseCount(routine);
            }
        }
        
        // Eliminar el ejercicio
        exercises.splice(exerciseIndex, 1);
        
        // Guardar los cambios
        localStorage.setItem('exercises', JSON.stringify(exercises));
        localStorage.setItem('routines', JSON.stringify(routines));
        
        // Actualizar la interfaz
        refreshUI();
    }
    
    // Función para duplicar un ejercicio
    function duplicateExercise(exerciseId) {
        // Encontrar el ejercicio
        const exercise = exercises.find(ex => ex.id === exerciseId);
        if (!exercise) return;
        
        // Crear una copia del ejercicio
        const newExercise = {
            ...exercise,
            id: Date.now().toString(),
            name: `${exercise.name} (copia)`,
            routineId: null, // La copia no pertenece a ninguna rutina inicialmente
            createdAt: new Date()
        };
        
        // Guardar el nuevo ejercicio
        exercises.push(newExercise);
        localStorage.setItem('exercises', JSON.stringify(exercises));
        
        // Mostrar el nuevo ejercicio
        displayExercise(newExercise);
    }
    
    // Función para eliminar una rutina
    function deleteRoutine(routineId) {
        // Confirmar la eliminación
        if (!confirm('¿Estás seguro de que deseas eliminar esta rutina?')) return;
        
        // Encontrar la rutina
        const routineIndex = routines.findIndex(r => r.id === routineId);
        if (routineIndex === -1) return;
        
        const routine = routines[routineIndex];
        
        // Liberar todos los ejercicios que estaban en esta rutina
        exercises.forEach(exercise => {
            if (exercise.routineId === routineId) {
                exercise.routineId = null;
            }
        });
        
        // Eliminar la rutina
        routines.splice(routineIndex, 1);
        
        // Guardar los cambios
        localStorage.setItem('exercises', JSON.stringify(exercises));
        localStorage.setItem('routines', JSON.stringify(routines));
        
        // Actualizar la interfaz
        refreshUI();
    }
    
    // Función para duplicar una rutina
    function duplicateRoutine(routineId) {
        // Encontrar la rutina
        const routine = routines.find(r => r.id === routineId);
        if (!routine) return;
        
        // Crear una copia de la rutina
        const newRoutineId = Date.now().toString();
        const newRoutine = {
            ...routine,
            id: newRoutineId,
            name: `${routine.name} (copia)`,
            exercises: [...routine.exercises], // Copiar los ejercicios asociados
            createdAt: new Date()
        };
        
        // Guardar la nueva rutina
        routines.push(newRoutine);
        
        // Duplicar los ejercicios asociados a la rutina
        const exercisesToDuplicate = exercises.filter(ex => ex.routineId === routineId);
        const newExercises = exercisesToDuplicate.map(ex => ({
            ...ex,
            id: `${ex.id}_copy_${Date.now()}`,
            routineId: newRoutineId,
            createdAt: new Date()
        }));
        
        // Agregar los nuevos ejercicios
        exercises.push(...newExercises);
        
        // Guardar los cambios
        localStorage.setItem('routines', JSON.stringify(routines));
        localStorage.setItem('exercises', JSON.stringify(exercises));
        
        // Actualizar la interfaz
        refreshUI();
    }
    
    // Función para cargar los datos guardados
    function loadSavedData() {
        exercises = JSON.parse(localStorage.getItem('exercises') || '[]');
        routines = JSON.parse(localStorage.getItem('routines') || '[]');
        refreshUI();
    }
    
    // Configurar el área de ejercicios para aceptar drops
    exercisesList.addEventListener('dragover', (e) => {
        e.preventDefault();
        exercisesList.classList.add('drop-zone');
    });
    
    exercisesList.addEventListener('dragleave', () => {
        exercisesList.classList.remove('drop-zone');
    });
    
    exercisesList.addEventListener('drop', (e) => {
        e.preventDefault();
        exercisesList.classList.remove('drop-zone');
        
        const exerciseId = e.dataTransfer.getData('text/plain');
        handleDrop(exerciseId, null); // null significa que no está asignado a ninguna rutina
    });
    
    // Exponer la función handleDrop globalmente para usarla desde HTML
    window.handleDrop = (event, routineId) => {
        event.preventDefault();
        const exerciseId = event.dataTransfer.getData('text/plain');
        
        // Si routineId es una cadena "null", convertirla a null real
        const targetRoutineId = routineId === "null" ? null : routineId;
        
        // Llamar a la función interna handleDrop
        handleDrop(exerciseId, targetRoutineId);
    };
    
    // Función para ejecutar una rutina
    function executeRoutine(routineId) {
        const routine = routines.find(r => r.id === routineId);
        if (!routine) return;
        
        // Obtener los ejercicios de la rutina
        const routineExercises = exercises.filter(ex => ex.routineId === routineId);
        if (routineExercises.length === 0) {
            alert('Esta rutina no tiene ejercicios asignados.');
            return;
        }
        
        // Guardar la rutina actual y reiniciar el índice
        currentRoutineExecution = {
            routine,
            exercises: routineExercises,
            currentRepetition: 1,
            totalRepetitions: routine.repetitions || 1
        };
        currentExerciseIndex = 0;
        
        // Mostrar el modal de ejecución
        openModal(executionModal);
        
        // Iniciar el contador inicial
        startInitialCountdown();
    }
    
    // Función para iniciar el contador inicial
    function startInitialCountdown() {
        const countdownContainer = document.getElementById('countdownContainer');
        const exerciseContainer = document.getElementById('exerciseContainer');
        const restContainer = document.getElementById('restContainer');
        const countdownElement = document.getElementById('countdown');
        
        // Mostrar el contenedor de cuenta regresiva inicial
        countdownContainer.style.display = 'block';
        exerciseContainer.style.display = 'none';
        restContainer.style.display = 'none';
        
        let count = 5;
        countdownElement.textContent = count;
        
        clearInterval(timerInterval);
        timerInterval = setInterval(() => {
            count--;
            countdownElement.textContent = count;
            
            if (count <= 0) {
                clearInterval(timerInterval);
                startExercise();
            }
        }, 1000);
    }
    
    // Función para iniciar un ejercicio
    function startExercise() {
        if (!currentRoutineExecution) {
            finishRoutine();
            return;
        }
        
        // Verificar si hemos terminado todos los ejercicios de la repetición actual
        if (currentExerciseIndex >= currentRoutineExecution.exercises.length) {
            // Verificar si hay más repeticiones pendientes
            if (currentRoutineExecution.currentRepetition < currentRoutineExecution.totalRepetitions) {
                // Incrementar el contador de repeticiones y reiniciar el índice de ejercicios
                currentRoutineExecution.currentRepetition++;
                currentExerciseIndex = 0;
                // Continuar automáticamente sin mostrar mensaje
            } else {
                // Todas las repeticiones completadas, finalizar la rutina
                finishRoutine();
                return;
            }
        }
        
        const countdownContainer = document.getElementById('countdownContainer');
        const exerciseContainer = document.getElementById('exerciseContainer');
        const restContainer = document.getElementById('restContainer');
        const exerciseNameElement = document.getElementById('exerciseName');
        const exerciseTimerElement = document.getElementById('exerciseTimer');
        
        // Obtener el ejercicio actual
        const currentExercise = currentRoutineExecution.exercises[currentExerciseIndex];
        
        // Crear un elemento de título nuevo para evitar problemas con el existente
        const nameContainer = document.querySelector('.exercise-name-container');
        nameContainer.innerHTML = '';
        
        const newTitle = document.createElement('h2');
        newTitle.id = 'exerciseName';
        newTitle.className = 'exercise-execution-title';
        newTitle.textContent = currentExercise.name;
        nameContainer.appendChild(newTitle);
        
        console.log('Nombre del ejercicio asignado:', currentExercise.name);
        
        // Mostrar el contenedor de ejercicio
        countdownContainer.style.display = 'none';
        exerciseContainer.style.display = 'block';
        restContainer.style.display = 'none';
        
        // Asegurarse de que el contenedor de ejercicio sea visible
        exerciseContainer.style.visibility = 'visible';
        exerciseContainer.style.opacity = '1';
        exerciseNameElement.style.display = 'block';
        exerciseNameElement.style.visibility = 'visible';
        exerciseNameElement.style.opacity = '1';
        
        // Calcular la duración total en segundos
        const totalSeconds = (currentExercise.duration.minutes * 60) + currentExercise.duration.seconds;
        let remainingSeconds = totalSeconds;
        
        // Actualizar el timer
        updateTimerDisplay(exerciseTimerElement, remainingSeconds);
        
        // Iniciar el contador
        clearInterval(timerInterval);
        timerInterval = setInterval(() => {
            remainingSeconds--;
            updateTimerDisplay(exerciseTimerElement, remainingSeconds);
            
            // Asegurarse de que el nombre del ejercicio siga visible
            if (exerciseNameElement.textContent === '') {
                exerciseNameElement.textContent = currentExercise.name;
            }
            
            if (remainingSeconds <= 0) {
                clearInterval(timerInterval);
                startRest();
            }
        }, 1000);
    }
    
    // Función para iniciar el descanso
    function startRest() {
        if (!currentRoutineExecution) {
            finishRoutine();
            return;
        }
        
        const currentExercise = currentRoutineExecution.exercises[currentExerciseIndex];
        
        const countdownContainer = document.getElementById('countdownContainer');
        const exerciseContainer = document.getElementById('exerciseContainer');
        const restContainer = document.getElementById('restContainer');
        const restTimerElement = document.getElementById('restTimer');
        
        // Mostrar el contenedor de descanso
        countdownContainer.style.display = 'none';
        exerciseContainer.style.display = 'none';
        restContainer.style.display = 'block';
        
        // Calcular la duración total del descanso en segundos
        const totalSeconds = (currentExercise.rest.minutes * 60) + currentExercise.rest.seconds;
        let remainingSeconds = totalSeconds;
        
        // Actualizar el timer
        updateTimerDisplay(restTimerElement, remainingSeconds);
        
        // Iniciar el contador
        clearInterval(timerInterval);
        timerInterval = setInterval(() => {
            remainingSeconds--;
            updateTimerDisplay(restTimerElement, remainingSeconds);
            
            if (remainingSeconds <= 0) {
                clearInterval(timerInterval);
                currentExerciseIndex++;
                startExercise();
            }
        }, 1000);
    }
    
    // Función para formatear y mostrar el tiempo
    function updateTimerDisplay(element, totalSeconds) {
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        element.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    
    // Función para finalizar la rutina
    function finishRoutine() {
        clearInterval(timerInterval);
        
        // Mostrar mensaje de finalización con información de repeticiones si está disponible
        if (currentRoutineExecution) {
            const totalReps = currentRoutineExecution.totalRepetitions;
            const completedReps = currentRoutineExecution.currentRepetition;
            alert(`¡Rutina completada! ${completedReps === totalReps ? `Se completaron las ${totalReps} repeticiones.` : `Se completaron ${completedReps} de ${totalReps} repeticiones.`}`);
        } else {
            alert('¡Rutina completada!');
        }
        
        // Reiniciar variables
        currentRoutineExecution = null;
        currentExerciseIndex = 0;
        closeModal(executionModal);
    }
    
    // Cargar datos guardados al iniciar
    loadSavedData();
    
    // Verificar si la app está instalada o en el navegador
    if (window.matchMedia('(display-mode: standalone)').matches) {
        const installInfo = document.createElement('p');
        installInfo.textContent = '¡App instalada!';
        installInfo.className = 'install-info';
        document.getElementById('app').appendChild(installInfo);
    }
});
