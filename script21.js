// Constants for DOM elements and images
const imgDome = '<img src="images/dome.svg" alt="dome" height="auto" width="100%" id="dome">';
const imgLevel1 = '<img src="images/buildLevel.svg" alt="level" height="auto" width="100%" id="level1">';

// Game state variables
let droppedInCell, oldCell, currentClass, currentToken;
let turnNumber = 1;
let touchMove, touchBuild, touchDome, touchRemove;
let boardHistory = [];
let userSavedBoard;
let historyIndex = -1;
const MAX_HISTORY = 5000;
let gMessage = [];
let player1God = "Mortal";
let player2God = "Mortal";
let hideCoordinates = false;

// Cached jQuery selectors
let $dropZones, $historyItems, $body, $gameBoardTable, $thElements;
let $userSaveButton, $userLoadButton, $hideButton;
let $backButton, $forthButton, $startButton, $endButton, $copyHistoryButton;
let $exportJPriceyButton, $screenShotButton;
let $editGodsButton, $importHistoryButton, $importHistoryAppendButton;
let $writeURLButton, $writeURLWithHistoryButton, $loadBoardButton, $resetButton, $toggleTouchButton;
let $moveButton, $domeButton, $removeButton, $buildButton;
let $toggleTouch;
let $player1GodDisplay, $player2GodDisplay;
let $boardSizeSlider, $boardSizeValue, $resetBoardSizeButton;
let $toggleColumnsButton, $columnsStatus, $toggleCoordinatesButton;
let $toggleHistoryButton, $historyPanel;

// Performance optimization variables
let cellCache = {};
let isImporting = false;
let batchDrawQueue = new Set();

// Initialize cached selectors
function initializeSelectors() {
    $dropZones = $(".dropZone");
    $historyItems = $('#historyItems');
    $body = $("body");
    $gameBoardTable = $('#gameBoardtable');
    $thElements = $("th");

    // Build cell cache for performance
    $dropZones.each(function () {
        cellCache[$(this).attr('id')] = $(this);
    });

    $userSaveButton = $("#userSaveButton");
    $userLoadButton = $("#userLoadButton");
    $hideButton = $("#hideButton");

    $backButton = $("#backButton");
    $forthButton = $("#forthButton");
    $startButton = $("#startButton");
    $endButton = $("#endButton");
    $copyHistoryButton = $("#copyHistoryButton");
    $exportJPriceyButton = $("#exportJPriceyButton");
    $screenShotButton = $("#screenShotButton");

    $editGodsButton = $("#editGodsButton");
    $importHistoryButton = $("#importHistoryButton");
    $importHistoryAppendButton = $("#importHistoryAppendButton")

    $writeURLWithHistoryButton = $("#writeURLWithHistoryButton");
    $writeURLButton = $("#writeURLButton");
    $loadBoardButton = $("#loadBoardButton");
    $resetButton = $("#resetButton");
    $toggleTouchButton = $("#toggleTouchButton");

    $moveButton = $("#moveButton");
    $domeButton = $("#domeButton");
    $removeButton = $("#removeButton");
    $buildButton = $("#buildButton");
    $toggleTouch = $("#toggleTouch");

    // God panel elements
    $player1GodDisplay = $("#player1God");
    $player2GodDisplay = $("#player2God");

    // Board Size control
    $boardSizeSlider = $("#boardSizeSlider");
    $boardSizeValue = $("#boardSizeValue");
    $resetBoardSizeButton = $("#resetBoardSizeButton");

    $toggleColumnsButton = $("#toggleColumnsButton");
    $columnsStatus = $("#columnsStatus");
    $toggleCoordinatesButton = $("#toggleCoordinatesButton");

    $toggleHistoryButton = $("#toggleHistoryButton");
    $historyPanel = $("#historyPanel");
}

// Detect touch device and set global touchMode flag
let touchMode = (() => {
    // Primary detection methods
    const isTouch =
        'ontouchstart' in window ||
        navigator.maxTouchPoints > 0 ||
        navigator.msMaxTouchPoints > 0;

    // Secondary detection for older browsers
    if (!isTouch) {
        try {
            document.createEvent('TouchEvent');
            return true;
        } catch (e) { }
    }

    return isTouch;
})();


let resizeTimeout;
$(window).on('resize', function () {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(updateTableFontSize, 250);
});

// Initialize the game
$(document).ready(function () {
    initializeSelectors(); // Initialize cached selectors first
    initializeGameState();
    drawTestBoard();
    updateHistoryItems(); // Initial render
    setupEventHandlers();
    setupClickableGods();
});

function initializeGameState() {
    const initialState = saveBoardstate();
    boardHistory = [initialState];
    gMessage = [""];
    historyIndex = 0;
}

/**
 * Sets up all event handlers for the game
 */
function setupEventHandlers() {
    // Game control buttons
    $userSaveButton.click(handleUserSave);
    $userLoadButton.click(handleUserLoad);

    $hideButton.click(hideToolbox);

    // Touch controlls
    $moveButton = $("#moveButton");
    $domeButton = $("#domeButton");
    $removeButton = $("#removeButton");
    $buildButton = $("#buildButton");

    // History navigation
    $backButton.click(() => navigateHistory(-1));
    $forthButton.click(() => navigateHistory(1));
    $startButton.click(goToStart);
    $endButton.click(goToEnd);
    $copyHistoryButton.click(copyHistory);
    $exportJPriceyButton.click(copyJPriceyExport);
    $screenShotButton.click(screenshotBoard);


    $importHistoryButton.click(async function () {
        try {
            // Read text directly from clipboard
            const history = await navigator.clipboard.readText();

            if (history) {
                // Normalize input
                const normalized = history
                    .replace(/(\d+)\.(\S)/g, '$1. $2') // Add space after numbers
                    .replace(/\s+/g, ' ')
                    .trim();

                const startTime = performance.now();
                importHistory(normalized);
                const endTime = performance.now();



                // Show feedback that import was successful
                showFeedback($importHistoryButton, "Imported from clipboard", "import history");
            } else {
                showFeedback($importHistoryButton, "Clipboard empty", "import history");
            }
        } catch (error) {
            console.error('Failed to read from clipboard:', error);

            // Fallback to prompt if clipboard access fails
            const history = prompt("Clipboard access denied. Please paste history or JPricey/santorini-ai formatted strings:");
            if (history) {
                const normalized = history
                    .replace(/(\d+)\.(\S)/g, '$1. $2')
                    .replace(/\s+/g, ' ')
                    .trim();

                const startTime = performance.now();
                importHistory(normalized);
                const endTime = performance.now();


            }
        }
    });

    $importHistoryAppendButton.click(async function () {
        try {
            const history = await navigator.clipboard.readText();
            if (history) {
                const normalized = history
                    .replace(/(\d+)\.(\S)/g, '$1. $2')
                    .replace(/\s+/g, ' ')
                    .trim();

                const startTime = performance.now();
                importHistoryAppend(normalized);
                const endTime = performance.now();


                showFeedback($importHistoryAppendButton, "Appended from clipboard", "append history");
            } else {
                showFeedback($importHistoryAppendButton, "Clipboard empty", "append history");
            }
        } catch (error) {
            console.error('Failed to read from clipboard:', error);
            const history = prompt("Clipboard access denied. Please paste history to append:");
            if (history) {
                const normalized = history
                    .replace(/(\d+)\.(\S)/g, '$1. $2')
                    .replace(/\s+/g, ' ')
                    .trim();
                importHistoryAppend(normalized);
            }
        }
    });


    // Game management
    $writeURLButton.click(writeURL);
    $writeURLWithHistoryButton.click(writeURLWithFutureHistory);
    $loadBoardButton.click(() => location.reload());
    $resetButton.click(resetGame);

    $toggleTouchButton.click(() => { enableDisableTouch(); });

    // Board interactions
    setupBoardInteractions();
    setupDragAndDrop();
    setupTouchSupport();

    // Add hotkey handler
    $(document).on('keydown', handleHotkeys);

    $dropZones.on('wheel', function (e) {
        // Prevent default scrolling
        e.preventDefault();
        if (e.originalEvent.deltaY < 0) {
            navigateHistory(-1);
        } else {
            navigateHistory(1);
        }
    });

    // Board size control
    $boardSizeSlider.on('input', handleBoardSizeChange);
    $resetBoardSizeButton.click(resetBoardSize);
    // Load saved board size
    loadBoardSize();

    $toggleHistoryButton.click(toggleHistoryPanel);

    // Columns toggle button
    $toggleColumnsButton.click(toggleColumnWidths);
    $toggleCoordinatesButton.click(toggleTdCoordinates);
    // Load saved column preference
    loadColumnPreference();
    loadCoordinatePreference();
    loadHistoryPreference();
}

function handleHotkeys(e) {
    // Ignore keys when focused on inputs
    if ($(e.target).is('input, textarea, select')) return;

    const key = e.key.toLowerCase();
    const ctrlCmd = e.ctrlKey || e.metaKey;

    // Navigation
    switch (key) {
        case 'a':
        case 'arrowleft':
        case 'backspace':
            e.preventDefault();
            $backButton.click();
            break;

        case 'd':
        case 'arrowright':
        case 'enter':
            e.preventDefault();
            $forthButton.click();
            break;

        case 'w':
        case 'arrowup':
        case 'home':
            e.preventDefault();
            $startButton.click();
            break;

        case 's':
        case 'arrowdown':
        case 'end':
            e.preventDefault();
            $endButton.click();
            break;
    }
}

function handleUserSave() {
    const currentState = saveBoardstate();
    userSavedBoard = currentState;

    // Only add new state if different from current history
    if (currentState !== boardHistory[historyIndex]) {
        updateHistory(currentState, 'user save');
    }

    showFeedback($userSaveButton, `${historyIndex}. ${gMessage[historyIndex]}`, 'mark turn');
    showFeedback($userLoadButton, `-> ${historyIndex}. ${gMessage[historyIndex]}`, `-> ${historyIndex}. ${gMessage[historyIndex]}`);
}

function handleUserLoad() {
    if (!userSavedBoard) {
        return;
    }

    const existingIndex = boardHistory.findIndex(state => state === userSavedBoard);

    if (existingIndex !== -1) {
        historyIndex = existingIndex;
        drawTestBoard(userSavedBoard);
    } else {
        updateHistory(userSavedBoard);
        drawTestBoard(userSavedBoard);
    }
}

function showFeedback($element, tempText, originalText) {
    // Pad tempText with non-breaking spaces if shorter
    const paddedText = tempText.length < originalText.length
        ? tempText + '\u00A0'.repeat(originalText.length - tempText.length)
        : tempText;
    $element
        .addClass("active-feedback")
        .html(paddedText.replace(/ /g, '&nbsp;')) // Replace spaces with &nbsp;
        .delay(1000)
        .queue(function () {
            $(this)
                .removeClass("active-feedback")
                .text(originalText)
                .dequeue();
        });
}

/**
 * Handles mouse interactions with the game board
 */
function setupBoardInteractions() {
    $dropZones.mousedown(function (e) {
        e.preventDefault();
        // Skip if interacting with a worker/token or in move mode
        if ($(".workerOnField:hover").length > 0 || $(".tokenOnField:hover").length > 0 || touchMove) {
            return;
        }

        const $cell = $(this);
        let blocks = Number($cell.attr("data-b"));

        // Handle different interaction modes
        if (touchBuild) handleBuildAction($cell, blocks);
        else if (touchRemove) handleRemoveAction($cell, blocks);
        else if (touchDome) handleDomeAction($cell);
        else handleDefaultClickActions($cell, blocks, e.which);

        draw($cell);
    });
}

/**
 * Handles build actions (blocks and domes)
 */
function handleBuildAction($cell, blocks) {
    if (blocks < 3 && $cell.attr("data-d") == 0) {
        $cell.attr("data-b", blocks + 1);
        logAction(`${$cell.attr("id")}(${blocks + 1})`);
    }
    else if ($cell.attr("data-d") == 0) {
        $cell.attr("data-d", "1");
        logAction(`${$cell.attr("id")}(X)`);
    }
}

/**
 * Handles remove actions (blocks and domes)
 */
function handleRemoveAction($cell, blocks) {
    if ($cell.attr("data-d") == 1) {
        $cell.attr("data-d", "0");
        logAction(`${$cell.attr("id")}(${blocks})-`);
    }
    else if (blocks > 0) {
        $cell.attr("data-b", blocks - 1);
        logAction(`${$cell.attr("id")}(${blocks - 1})-`);
    }
}

/**
 * Toggles dome state
 */
function handleDomeAction($cell) {
    const newState = $cell.attr("data-d") == "1" ? "0" : "1";
    $cell.attr("data-d", newState);
    logAction(`${$cell.attr("id")}${newState == "1" ? "(X)" : `(${$cell.attr("data-b")})-`}`);
}

/**
 * Handles default click actions based on mouse button
 */
function handleDefaultClickActions($cell, blocks, mouseButton) {
    switch (mouseButton) {
        case 1: // Left click - build
            handleBuildAction($cell, blocks)
            break;

        case 3: // Right click - remove
            handleRemoveAction($cell, blocks)
            break;

        case 2: // Middle click - toggle dome
            handleDomeAction($cell);
            break;
    }
}

/**
 * Sets up drag and drop functionality for workers and tokens
 */

// Set dragging width dynamically
$(document).on('dragstart', '.figures, .workerOnField, .tokenOnField', function () {
    const originalWidth = $(this).width();
    $('.ui-draggable-dragging').css('width', originalWidth * 1.2);
});

$(document).on('dragstop', '.figures, .workerOnField, .tokenOnField', function () {
    $(this).css('width', ''); // Reset to CSS default
});

function setupDragAndDrop() {
    // Toolbox figures
    $(".figures").draggable({
        helper: "clone",
        start: function () {
            $(this).css("z-index", 100);
            currentToken = $(this).attr("data-t");
        }
    });

    // Workers and tokens on the board
    $body
        .on("dragstart", ".workerOnField, .tokenOnField", function () {
            droppedInCell = false;
            oldCell = $(this).parent().attr("id");

            currentClass = $(this).attr("data-w");
            currentToken = $(this).attr("data-t");
        })
        .on("dragstop", ".workerOnField, .tokenOnField", function () {
            if (!droppedInCell) handleDroppedOutside();
        });

    // Drop zones
    $dropZones.droppable({
        accept: ".figures, .workerOnField, .tokenOnField",
        drop: handleDrop
    });
}

/**
 * Handles items dropped outside valid cells
 */
function handleDroppedOutside() {
    if (!oldCell) { return };

    if (currentClass) {
        $("#" + oldCell).attr("data-w", "0");
        logAction(`${oldCell}-X-${currentClass}`);
    }
    else {
        // Remove the appropriate token
        for (let i = 1; i <= 4; i++) {
            if ($("#" + oldCell).attr(`data-t${i}`) == currentToken) {
                $("#" + oldCell).attr(`data-t${i}`, "0");
                logAction(`${oldCell}-X-${currentToken}`);
                break;
            }
        }
    }

    draw($("#" + oldCell));
    resetDragState();
}

/**
 * Handles drops onto valid cells
 */
function handleDrop(event, ui) {
    droppedInCell = true;
    const $cell = $(this);

    if (!$cell || !$cell.length) {
        console.warn('Invalid drop target');
        return;
    }

    // Ignore drop on same cell
    if ($cell.attr("id") == oldCell) return;

    const currentWorker = $(ui.draggable).attr("data-w");

    // Handle worker placement
    if (currentWorker && $cell.attr("data-d") == 0) {
        $cell.attr("data-w", currentWorker);
        if (!oldCell) {
            logAction(`${$cell.attr("id")}-${currentWorker}`);
        }
    }

    // Handle token placement
    if (currentToken) {
        for (let i = 1; i <= 4; i++) {
            if ($cell.attr(`data-t${i}`) == "0") {
                $cell.attr(`data-t${i}`, currentToken);
                if (!oldCell)
                    logAction(`${$cell.attr("id")}-${currentToken}`);
                break;
            }
        }
    }

    // Handle movement from old cell
    if (oldCell) {
        if (currentWorker) {
            $("#" + oldCell).attr("data-w", "0");
            logAction(`${oldCell}-${$cell.attr("id")}`);
        }
        else {
            for (let i = 1; i <= 4; i++) {
                if ($("#" + oldCell).attr(`data-t${i}`) == currentToken) {
                    $("#" + oldCell).attr(`data-t${i}`, "0");
                    logAction(`${oldCell}-${$cell.attr("id")}-${currentToken}`);
                    break;
                }
            }
        }
        draw($("#" + oldCell));
    }

    draw($cell);
    resetDragState();
}

/**
 * Resets drag state variables
 */
function resetDragState() {
    droppedInCell = oldCell = currentClass = currentToken = false;
}

/**
 * Sets up touch support for mobile devices
 */
function setupTouchSupport() {
    // Touch mode buttons setup
    const touchButtons = [
        { id: "#moveButton", mode: () => { touchBuild = touchDome = touchRemove = touchMove = 0; touchMove = 1; } },
        { id: "#domeButton", mode: () => { touchBuild = touchDome = touchRemove = touchMove = 0; touchDome = 1; } },
        { id: "#removeButton", mode: () => { touchBuild = touchDome = touchRemove = touchMove = 0; touchRemove = 1; } },
        { id: "#buildButton", mode: () => { touchBuild = touchDome = touchRemove = touchMove = 0; touchBuild = 1; } }
    ];

    // Set up click handlers for touch buttons
    touchButtons.forEach(button => {
        $(button.id).click(function () {
            if (touchMode) {
                // Reset all modes
                touchBuild = touchDome = touchRemove = touchMove = 0;

                // Set the selected mode
                button.mode();

                // Update button appearances
                touchButtons.forEach(b => $(b.id).css("background-color", "#3a3a3a"));
                $(this).css("background-color", "#BF4B4B");
            }
        });
    });

    // Initialize touch mode if detected
    if (touchMode) {
        $moveButton.css("background-color", "#BF4B4B");
        $toggleTouch.prop("checked", true);

        touchMove = 1;
        touchBuild = touchDome = touchRemove = 0;
    }
}

function enableDisableTouch() {
    touchMode = !touchMode; // Toggle touch mode

    if (touchMode) {
        // Enable touch mode
        $moveButton.css("background-color", "#BF4B4B");
        $domeButton.css("background-color", "#3a3a3a");
        $removeButton.css("background-color", "#3a3a3a");
        $buildButton.css("background-color", "#3a3a3a");
        $toggleTouch.prop("checked", true);

        touchMove = 1;
        touchBuild = touchDome = touchRemove = 0;
    } else {
        // Disable touch mode
        $moveButton.css("background-color", "#3a3a3a");
        $domeButton.css("background-color", "#3a3a3a");
        $removeButton.css("background-color", "#3a3a3a");
        $buildButton.css("background-color", "#3a3a3a");
        $toggleTouch.prop("checked", false);

        touchMove = touchBuild = touchDome = touchRemove = 0;
    }
}

/**
 * Optimized draw function with batching support
 */
function draw(tdToFill, forceImmediate = false) {
    if (isImporting && !forceImmediate) {
        // Batch draw requests during import
        const cellId = $(tdToFill).attr('id');
        batchDrawQueue.add(cellId);
        return;
    }

    const $cell = $(tdToFill);
    $cell.empty();
    // Cleanup for cloned elements
    $cell.find('.workerOnField, .tokenOnField').draggable('destroy').remove();

    // Draw dome if present
    if ($cell.attr("data-d") == "1") {
        $cell.prepend(imgDome);
    }

    // Draw building levels
    const blocks = Number($cell.attr("data-b"));
    for (let i = 0; i < blocks; i++) {
        $cell.append(imgLevel1);
    }

    // Draw tokens (4 possible slots)
    for (let i = 4; i >= 1; i--) {
        const token = $cell.attr(`data-t${i}`);
        if (token != "0") {
            $cell.prepend(
                $(`#${token}`).clone()
                    .draggable({ helper: "clone" })
                    .css("position", "static")
                    .addClass("tokenOnField")
            );
        }
    }

    // Draw worker if present
    const worker = $cell.attr("data-w");
    if (worker != "0") {
        $cell.prepend(
            $(`#${worker}`).clone()
                .draggable({ helper: "clone" })
                .css("position", "static")
                .addClass("workerOnField")
        );
    }
}

/**
 * Process batched draw requests
 */
function processBatchDraw() {
    if (batchDrawQueue.size === 0) return;

    batchDrawQueue.forEach(cellId => {
        const $cell = cellCache[cellId];
        if ($cell) {
            draw($cell, true);
        }
    });
    batchDrawQueue.clear();
}

/**
 * Clears and resets the entire board
 */
function clearBoard() {
    $dropZones.each(function () {
        $(this).empty().attr({
            'data-d': '0',
            'data-b': '0',
            'data-w': '0',
            'data-t1': '0',
            'data-t2': '0',
            'data-t3': '0',
            'data-t4': '0'
        });
    });
}

/**
 * Optimized clear board for imports - only resets attributes without DOM manipulation
 */
function clearBoardFast() {
    $dropZones.each(function () {
        $(this).attr({
            'data-d': '0',
            'data-b': '0',
            'data-w': '0',
            'data-t1': '0',
            'data-t2': '0',
            'data-t3': '0',
            'data-t4': '0'
        });
    });
}

/**
 * Logs an action to the game log
 */
function logAction(message) {
    // Save state to history after each action
    const currentState = saveBoardstate();
    if (currentState !== boardHistory[historyIndex]) {
        updateHistory(currentState, message);
    }
}

/**
 * Resets the game to initial state
 */
function resetGame() {
    window.history.replaceState({}, '', location.pathname);
    boardHistory = [""];
    gMessage = [""];
    historyIndex = 0;

    // Reset god names
    player1God = "Mortal";
    player2God = "Mortal";
    updateGodDisplay();

    drawTestBoard();
}

/**
 * Updates the URL with the current game state
 */
function writeURL() {
    // Don't update URL during imports
    if (isImporting) {

        return;
    }

    window.history.replaceState({}, '', location.pathname);
    const newParams = saveBoardstate();
    window.history.replaceState({}, '', `${location.pathname}?${newParams}`);
}

/**
 * Writes current board state to URL in legacy format and appends following history/turns
 */
function writeURLWithFutureHistory() {
    // Don't update URL during imports
    if (isImporting) {

        return;
    }

    // Store current position
    const currentHistoryIndex = historyIndex;

    // Go to the starting point (the state before future turns)
    const startingIndex = historyIndex;

    // Save the starting state
    drawTestBoard(boardHistory[startingIndex]);
    const startingState = saveBoardstate();

    // Restore current position
    historyIndex = currentHistoryIndex;
    drawTestBoard(boardHistory[historyIndex]);

    // Collect future moves (from startingIndex + 1 to end)
    let futureMoves = [];
    for (let i = startingIndex + 1; i < gMessage.length; i++) {
        // Skip empty or system messages
        if (gMessage[i] && gMessage[i] !== "url" && gMessage[i] !== "user save") {
            // Remove turn numbers and use single-character format
            const action = gMessage[i].replace(/^\d+\.\s*/, ''); // Remove "X. " prefix
            futureMoves.push(action);
        }
    }

    // Construct the URL with appended history using % as delimiter
    let newURL = `${location.pathname}?${startingState}`;

    if (futureMoves.length > 0) {
        const futureHistoryString = futureMoves.join('%'); // Use % instead of ,
        // No need to URL encode since % is already URL-safe
        newURL += `&his(${futureHistoryString})`;
    }

    // Update the URL without reloading
    window.history.replaceState({}, '', newURL);

    // Provide feedback
    showFeedback($writeURLButton, `URL + ${futureMoves.length} future turns`, "write URL");
}

/**
 * Helper function for when we're at the current/latest state
 */
function writeURLWithFutureHistoryFromCurrent() {
    const currentState = saveBoardstate();

    // Collect future moves (should be empty if we're at the end)
    let futureMoves = [];
    for (let i = historyIndex + 1; i < gMessage.length; i++) {
        if (gMessage[i] && gMessage[i] !== "url" && gMessage[i] !== "user save") {
            const action = gMessage[i].replace(/^\d+\.\s*/, '');
            futureMoves.push(action);
        }
    }

    let newURL = `${location.pathname}?${currentState}`;

    if (futureMoves.length > 0) {
        const futureHistoryString = futureMoves.join('%');
        const encodedHistory = encodeURIComponent(futureHistoryString);
        newURL += `&his(${encodedHistory})`;
    }

    window.history.replaceState({}, '', newURL);
    showFeedback($writeURLButton, `URL + ${futureMoves.length} future turns`, "write URL");
}

/**
 * Saves the current board state
 */
function saveBoardstate(target = {}) {
    const params = new URLSearchParams();

    // Save cell states
    $dropZones.each(function () {
        const $cell = $(this);
        const cellId = $cell.attr("id");

        ['b', 'd', 'w', 't1', 't2', 't3', 't4'].forEach(attr => {
            const value = $cell.attr(`data-${attr}`);
            if (value && value !== "0" && !(attr === "d" && value !== "1")) {
                params.set(`${cellId}-${attr}`, value);
            }
        });
    });

    // Save god names to URL
    if (player1God !== "Mortal") {
        params.set('p1god', player1God);
    }
    if (player2God !== "Mortal") {
        params.set('p2god', player2God);
    }

    const stateString = params.toString();

    // Handle different output targets
    if (typeof target === 'object') {
        if (Array.isArray(target)) {
            target.push(stateString);
        }
        else if (target !== null) {
            Object.assign(target, { boardState: stateString });
        }
    }
    else if (typeof target === 'string') {
        window[target] = stateString;
    }

    return stateString;
}

/**
 * Updates the history items display
 */
function updateHistoryItems() {
    $historyItems.empty();

    if (boardHistory.length === 0) {
        $historyItems.append('<div>No history yet</div>');
        return;
    }
    else if (boardHistory.length > 1000) {
        $historyItems.html('<div>History too large to display (' + boardHistory.length + ' items)</div>');
        return;
    }

    // Only render visible items for performance
    const startIndex = Math.max(0, historyIndex - 999);
    const endIndex = Math.min(boardHistory.length, historyIndex + 999);

    for (let i = startIndex; i < endIndex; i++) {
        const isCurrent = i === historyIndex;
        $historyItems.append(`
            <div style="padding: 5px; border-bottom: 1px solid #eee; cursor: pointer; width: fit-content; float: left;
                        ${isCurrent ? 'background:rgb(135, 70, 70); font-weight: bold;' : ''}" 
                 data-index="${i}">
                ${i}. ${gMessage[i]}  
            </div>
        `);
    }

    // SINGLE DELEGATED HANDLER instead of multiple individual handlers
    $historyItems
        .off('click.history')
        .on('click.history', '[data-index]', function () {
            historyIndex = $(this).data('index');
            drawTestBoard(boardHistory[historyIndex]);
        });
}

/**
 * Optimized history update for imports
 */
function updateHistory(boardStateToAdd, message, skipDomUpdate = false) {
    // Remove future states if not at end
    if (historyIndex < boardHistory.length - 1) {
        boardHistory = boardHistory.slice(0, historyIndex + 1);
        gMessage = gMessage.slice(0, historyIndex + 1);
    }

    // Add new state only if different from current
    if (boardStateToAdd !== boardHistory[historyIndex]) {
        boardHistory.push(boardStateToAdd);
        gMessage.push(message == undefined ? "url" : message);
        historyIndex++;

        if (!skipDomUpdate) {
            updateHistoryItems();
        }
    }

    // Limit history size
    while (boardHistory.length > MAX_HISTORY) {
        boardHistory.shift();
        gMessage.shift();
        historyIndex = Math.max(historyIndex - 1, 0);
    }
}

/**
 * Bulk update history for imports
 */
function bulkUpdateHistory(states, messages) {
    boardHistory = states;
    gMessage = messages;
    historyIndex = states.length - 1;
    updateHistoryItems();
}

/**
 * Navigates through history
 */
function navigateHistory(direction) {
    const newIndex = historyIndex + direction;

    // Validate new index range
    if (newIndex >= 0 && newIndex < boardHistory.length) {
        historyIndex = newIndex;
        drawTestBoard(boardHistory[historyIndex]);
        updateHistoryItems();
    }
}

/**
 * Copy history/gMessage to clipboard
 */
function copyHistory() {
    let str = $historyItems.text().replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/^0\.\s+/, '');
    navigator.clipboard.writeText(str);
    showFeedback($copyHistoryButton, "copied", "copy history");
}

/**
 * Goes to the first state in history
 */
function goToStart() {
    if (boardHistory.length > 0) {
        if (gMessage[1] === "url") {
            historyIndex = 1;
            drawTestBoard(boardHistory[1]);
        }
        else {
            historyIndex = 0;
            drawTestBoard(boardHistory[0]);
        }
    }
}

/**
 * Goes to the most recent state in history
 */
function goToEnd() {
    if (boardHistory.length > 0) {
        historyIndex = boardHistory.length - 1;
        drawTestBoard(boardHistory[historyIndex]);
    }
}

/**
 * Optimized board drawing - enhanced to handle mixed formats with appended history
 */
function drawTestBoard(boardState) {
    // Use fast clear during imports
    if (isImporting) {
        clearBoardFast();
    } else {
        clearBoard();
    }

    let params;
    let isFromHistory = false;
    const validAttributes = new Set(['b', 'd', 'w', 't1', 't2', 't3', 't4']);
    const cellUpdates = new Map();
    let historyToAppend = null;

    // Determine state source
    if (typeof boardState === 'undefined' || boardState === null) {
        const urlParams = window.location.search.slice(1);

        // Check for JPricey format with appended history FIRST
        const jpriceyWithHistoryMatch = urlParams.match(/^(\d{25}\/\d+\/[^&]+)&his\((.*)\)$/);
        // Replace the nested setTimeout with a proper async approach:
        if (jpriceyWithHistoryMatch) {

            const boardPart = jpriceyWithHistoryMatch[1];
            historyToAppend = jpriceyWithHistoryMatch[2];




            // Preserve the original URL
            const originalURL = window.location.href;

            // Use a promise to ensure sequential execution
            const importWithHistory = async () => {
                await new Promise(resolve => {
                    importJPriceyHistory(boardPart);
                    setTimeout(resolve, 300); // Wait for JPricey import to complete
                });

                if (historyToAppend) {

                    importLegacyHistoryAppend(historyToAppend);

                    // Restore the original URL after import is complete
                    setTimeout(() => {
                        window.history.replaceState({}, '', originalURL);

                    }, 200);
                }
            };

            importWithHistory();
            return;
        }
        // Check for pure JPricey format (without history)
        else if (urlParams.match(/^\d{25}\/\d+\/[^&]+$/)) {

            importJPriceyHistory(urlParams);
            return;
        }
        // Check for legacy format with appended history
        else {
            const legacyWithHistoryMatch = urlParams.match(/(.*)&his\((.*)\)$/);
            if (legacyWithHistoryMatch) {

                const boardPart = legacyWithHistoryMatch[1];
                historyToAppend = legacyWithHistoryMatch[2];




                params = new URLSearchParams(boardPart);
            } else {
                // Normal URL parameter parsing (legacy format without history)
                params = new URLSearchParams(urlParams);
            }
        }
    } else if (typeof boardState === 'string') {
        // Check for mixed format in history string
        // Check for JPricey format with history FIRST
        const jpriceyWithHistoryMatch = boardState.match(/^(\d{25}\/\d+\/[^&]+)&his\((.*)\)$/);
        if (jpriceyWithHistoryMatch) {

            const boardPart = jpriceyWithHistoryMatch[1];
            historyToAppend = jpriceyWithHistoryMatch[2];
            importJPriceyHistory(boardPart);

            // Process appended history after JPricey import
            setTimeout(() => {
                if (historyToAppend) {
                    importLegacyHistoryAppend(historyToAppend);
                }
            }, 200);
            return;
        }
        // Check for pure JPricey format
        else if (boardState.match(/^\d{25}\/\d+\/[^&]+$/)) {

            importJPriceyHistory(boardState);
            return;
        }
        // Check for legacy format with history
        else {
            const legacyWithHistoryMatch = boardState.match(/^([^&]*(?:&[^&]+)*)&his\((.*)\)$/);
            if (legacyWithHistoryMatch) {

                const boardPart = legacyWithHistoryMatch[1];
                historyToAppend = legacyWithHistoryMatch[2];
                params = new URLSearchParams(boardPart);
            } else {
                isFromHistory = boardHistory.includes(boardState);
                params = new URLSearchParams(boardState);
            }
        }
    } else {
        console.error("Invalid board state provided");
        return;
    }

    // Process legacy format if we have params
    if (params) {
        // Load god names from URL parameters and format them
        const p1god = params.get('p1god');
        const p2god = params.get('p2god');
        if (p1god) player1God = formatGodName(p1god);
        if (p2god) player2God = formatGodName(p2god);
        updateGodDisplay();

        // Batch process parameters
        for (const [key, value] of params.entries()) {
            // Handle player names first
            if (key.startsWith('p') && key.length === 2) {
                const playerNum = key[1];
                if (playerNum >= 1 && playerNum <= 4) {
                    $(`#p${playerNum}Button`).text(value);
                }
                continue;
            }

            // Skip history parameters (they start with numbers or parentheses)
            if (key.match(/^\d|\(/)) {
                continue;
            }

            // Process cell attributes
            const cellId = key.slice(0, 2).toUpperCase();
            const attribute = key.slice(3);

            if (!validAttributes.has(attribute)) {
                if (!key.startsWith('p')) console.warn("Unknown attribute:", attribute);
                continue;
            }

            // Group updates by cell ID
            if (!cellUpdates.has(cellId)) {
                cellUpdates.set(cellId, { $cell: cellCache[cellId], attrs: {} });
            }
            cellUpdates.get(cellId).attrs[attribute] = value;
        }

        // Apply batched cell updates
        cellUpdates.forEach(({ $cell, attrs }) => {
            if (!$cell || !$cell.length) {
                console.warn("Invalid cell ID:", cellId);
                return;
            }

            // Set all attributes at once
            Object.entries(attrs).forEach(([attr, val]) => {
                $cell.attr(`data-${attr}`, val);
            });

            if (!isImporting) {
                draw($cell);
            }
        });
    }

    // Process appended history if present (for legacy format)
    if (historyToAppend) {


        // Save the initial board state to history first
        const initialState = saveBoardstate();
        if (!isFromHistory && !isImporting) {
            updateHistory(initialState, "url");  // Changed from "initial setup" to "url"
        }

        // Then append the history
        setTimeout(() => {
            importLegacyHistoryAppend(historyToAppend);
        }, 100);
    } else {
        // Update history state normally (no appended history)
        if (!isFromHistory && !isImporting) {
            const currentState = saveBoardstate();
            if (boardHistory[historyIndex] !== currentState) {
                updateHistory(currentState, "url");  // Also fix this to use "url"
            }
        }
    }

    // Process any batched draws
    if (isImporting) {
        $dropZones.each(function () {
            draw($(this), true);
        });
        batchDrawQueue.clear();
    } else {
        processBatchDraw();
    }
    if (batchDrawQueue.size > 0) {
        console.warn('Batch draw queue not empty, forcing clear');
        batchDrawQueue.clear();
    }

    // Batch UI updates
    requestAnimationFrame(() => {
        updateHistoryItems();
    });
}

function detectFormat(historyString) {
    // Check if it matches JPricey format (25 digits followed by slash and numbers)
    const jpriceyRegex = /^\d{25}\/\d+\//;
    const lines = historyString.split('\n').filter(line => line.trim());

    if (lines.length > 0) {
        const firstLine = lines[0].replace('>', '').trim();
        if (jpriceyRegex.test(firstLine)) {
            return 'jpricey';
        }
    }

    return 'legacy';
}

function importHistory(historyString) {
    const format = detectFormat(historyString);

    // Show loading indicator
    $importHistoryButton.text('importing...').prop('disabled', true);

    // Use setTimeout to allow UI to update
    setTimeout(() => {
        try {
            if (format === 'jpricey') {
                importJPriceyHistory(historyString);
                console.log("trying importJPriceyHistory");
            } else {
                importLegacyHistory(historyString);
                console.log("trying importLegacyHistory");
                
            }
        } catch (error) {
            console.error('Import failed:', error);
            alert('Import failed: ' + error.message);
        } finally {
            $importHistoryButton.text('import history').prop('disabled', false);
        }
    }, 10);
}


/**
 * Optimized JPricey history import
 */
function importJPriceyHistory(historyString) {



    isImporting = true;
    batchDrawQueue.clear();

    const startTime = performance.now();

    try {

        resetGame();
        let historyCounter = 0;
        const newBoardHistory = [];
        const newGMessages = [];
        let highlightIndex = -1;

        // Precompute cell order
        const cellOrder = [
            'A5', 'B5', 'C5', 'D5', 'E5',
            'A4', 'B4', 'C4', 'D4', 'E4',
            'A3', 'B3', 'C3', 'D3', 'E3',
            'A2', 'B2', 'C2', 'D2', 'E2',
            'A1', 'B1', 'C1', 'D1', 'E1'
        ];


        // IMPROVED TURN SPLITTING - Split by JPricey format pattern
        let turns = [];

        // Method 1: Split by spaces that are preceded by 25 digits and followed by slash and number
        const turnPattern = /(\d{25}\/\d+\/[^\/]+\/[^\/\s]+)/g;
        const matches = historyString.match(turnPattern);

        if (matches && matches.length > 0) {
            turns = matches;

        } else {
            // Method 2: Split by spaces and filter for valid JPricey format
            turns = historyString.split(/\s+/).filter(turn => {
                const parts = turn.split('/');
                return parts.length >= 4 && parts[0].length === 25 && /^\d+$/.test(parts[0]);
            });

        }

        // Method 3: If still no turns, try to split by lines
        if (turns.length === 0) {
            turns = historyString.split('\n').filter(line => line.trim());

        }




        // Process each turn
        turns.forEach((turnString, index) => {



            let isHighlighted = false;

            if (turnString.startsWith('>')) {
                turnString = turnString.substring(1).trim();
                isHighlighted = true;
                highlightIndex = index;


            }

            // Clean up the turn string
            turnString = turnString.replace(/\s+/g, ' ').trim();


            const parts = turnString.split('/');



            if (parts.length < 4) {

                return;
            }

            const boardString = parts[0].trim();
            const turnNumber = parts[1].trim();
            const player1Data = parts[2].trim();
            const player2Data = parts[3].trim();






            // Validate board string
            if (boardString.length !== 25) {

                return;
            }

            // Validate board string contains only digits
            if (!/^\d+$/.test(boardString)) {

                return;
            }



            // Clear the board for this state (fast version)

            clearBoardFast();

            // Process the 25-digit board string

            for (let i = 0; i < 25; i++) {
                const cellId = cellOrder[i];
                const level = parseInt(boardString[i]);
                const $cell = cellCache[cellId];

                if (!isNaN(level)) {
                    if (level === 0) {
                        $cell.attr('data-b', '0').attr('data-d', '0');
                    } else if (level >= 1 && level <= 3) {
                        $cell.attr('data-b', level.toString()).attr('data-d', '0');
                    } else if (level === 4) {
                        $cell.attr('data-b', '3').attr('data-d', '1');
                    }
                } else {

                }
            }


            // Process both players and capture god names

            const player1GodName = processPlayerData(player1Data, 'white');

            const player2GodName = processPlayerData(player2Data, 'blue');



            // Set god names for this turn
            setGodNames(player1GodName, player2GodName, true);

            // Save the state to history (without DOM updates)
            const newState = saveBoardstate();
            let actionText = `Turn ${turnNumber}`;
            if (isHighlighted) {
                actionText = `→ ${actionText}`;
            }

            if (historyCounter === 0) {
                newBoardHistory[0] = newState;
                newGMessages[0] = actionText;

            } else {
                newBoardHistory.push(newState);
                newGMessages.push(actionText);

            }

            historyCounter++;

        });





        // Bulk update history at the end

        bulkUpdateHistory(newBoardHistory, newGMessages);

        // Set highlight index if found, otherwise go to URL state (index 0)
        if (highlightIndex !== -1 && highlightIndex < newBoardHistory.length) {
            historyIndex = highlightIndex;

        } else if (newBoardHistory.length > 0) {
            historyIndex = 0;  // Stay at URL state (index 0)

        } else {

        }

        // Draw final state
        if (newBoardHistory.length > 0) {

            isImporting = false; // Turn off import mode for final draw
            drawTestBoard(newBoardHistory[historyIndex]);
        } else {

        }

    } catch (error) {
        console.error('❌ ERROR in importJPriceyHistory:', error);
        isImporting = false;
        batchDrawQueue.clear();
        throw error;
    } finally {
        isImporting = false;
        const endTime = performance.now();
        const duration = (endTime - startTime).toFixed(2);


    }

    // Helper function to process player data
    function processPlayerData(playerData, color) {


        if (!playerData) {

            return 'mortal';
        }

        let godName = 'mortal';
        let workersString = '';
        let tokens = [];

        // Case 1: Has brackets [tokens]
        if (playerData.includes('[') && playerData.includes(']')) {

            const bracketStart = playerData.indexOf('[');
            const bracketEnd = playerData.indexOf(']');

            // Extract god name (before bracket)
            godName = playerData.substring(0, bracketStart);

            // Extract bracket content
            const bracketContent = playerData.substring(bracketStart + 1, bracketEnd);

            // Extract workers (after bracket)
            const afterBracket = playerData.substring(bracketEnd + 1);

            if (afterBracket.startsWith(':')) {
                workersString = afterBracket.substring(1);
            } else {
                workersString = afterBracket;
            }





            // Parse tokens from bracket content
            if (bracketContent.includes('|')) {

                const [level, tokensString] = bracketContent.split('|');
                tokens = tokensString.split(',').map(cell => cell.trim()).filter(cell =>
                    cell && cell.match(/^[A-Ea-e][1-5]$/i)
                );

            } else {

                tokens = bracketContent.split(',').map(cell => cell.trim()).filter(cell =>
                    cell && cell.match(/^[A-Ea-e][1-5]$/i)
                );

            }
        }
        // Case 2: Has colon but no brackets (just workers)
        else if (playerData.includes(':')) {

            const colonIndex = playerData.indexOf(':');
            godName = playerData.substring(0, colonIndex);
            workersString = playerData.substring(colonIndex + 1);

        }
        // Case 3: No special notation (just workers or just god name)
        else {


            // Check if it's just a god name or has workers
            if (playerData.includes(',')) {
                // Has commas, so it's workers
                godName = 'mortal';
                workersString = playerData;

            } else {
                // No commas, so it's just a god name
                godName = playerData;
                workersString = '';

            }
        }

        // Parse and place workers
        if (workersString) {
            const workerCells = workersString.split(',').map(cell => cell.trim()).filter(cell => {
                const isValid = cell && cell.match(/^[A-Ea-e][1-5]$/i);
                if (!isValid) {

                }
                return isValid;
            });



            workerCells.forEach((cellId, workerIndex) => {
                const cleanCellId = cellId.toUpperCase();
                const $cell = cellCache[cleanCellId];

                if (!$cell || $cell.length === 0) {

                    return;
                }

                let workerType;
                if (color === 'white') {
                    workerType = 'Wm';
                } else {
                    workerType = 'Bm';
                }


                $cell.attr('data-w', workerType);
            });
        } else {

        }

        // Place tokens
        if (tokens.length > 0) {


            tokens.forEach((cellId) => {
                const cleanCellId = cellId.toUpperCase();
                const $cell = cellCache[cleanCellId];

                if (!$cell || $cell.length === 0) {

                    return;
                }

                const tokenType = color === 'white' ? 'Wt' : 'Bt';


                // Find empty token slot
                let placed = false;
                for (let i = 1; i <= 4; i++) {
                    if ($cell.attr(`data-t${i}`) === '0') {
                        $cell.attr(`data-t${i}`, tokenType);

                        placed = true;
                        break;
                    }
                }

                if (!placed) {

                }
            });
        } else {

        }


        return godName;
    }
}


/**
 * Optimized legacy history import
 */
function importLegacyHistory(historyString) {
    isImporting = true;
    batchDrawQueue.clear();

    try {
        resetGame();
        let historyCounter = 0;
        const newBoardHistory = [];
        const newGMessages = [];

        // Simple and reliable parsing: split by number patterns
        const actions = [];
        const parts = historyString.split(/(?:\d+\.\s*)+/);

        // The first part is usually empty, so we skip it
        for (let i = 1; i < parts.length; i++) {
            const action = parts[i].trim();
            if (action && action !== 'url' && action.length > 1) {
                actions.push(action);
            }
        }

        // Helper function to convert piece to correct case
        function correctPieceCase(piece) {
            if (piece.length === 2) {
                const firstChar = piece[0].toUpperCase();
                const secondChar = piece[1].toLowerCase();
                return firstChar + secondChar;
            }
            return piece;
        }

        // Process each action
        actions.forEach((action, index) => {
            let processed = false;

            // 1. DIRECT PLACEMENT: D2-Wf, C3-Yt
            if (action.match(/^[A-Ea-e][1-5]-[WRBYwrby][fmt]$/)) {
                const [cell, piece] = action.split('-');
                const $cell = cellCache[cell.toUpperCase()];
                const correctedPiece = correctPieceCase(piece);

                if (correctedPiece.endsWith('t')) {
                    // Token placement
                    for (let i = 1; i <= 4; i++) {
                        if ($cell.attr(`data-t${i}`) === '0') {
                            $cell.attr(`data-t${i}`, correctedPiece);
                            break;
                        }
                    }
                } else {
                    // Worker placement
                    $cell.attr('data-w', correctedPiece);
                }
                processed = true;
            }

            // 2. BUILDING: E4(1), D2(X)
            else if (action.match(/^[A-Ea-e][1-5]\(\d\)$/) || action.match(/^[A-Ea-e][1-5]\(X\)$/)) {
                const cell = action.substring(0, 2).toUpperCase();
                const value = action.substring(3, 4);
                const $cell = cellCache[cell];

                if (value === 'X') {
                    $cell.attr('data-d', '1');
                } else {
                    $cell.attr('data-b', value).attr('data-d', '0');
                }
                processed = true;
            }

            // 3. BUILDING REMOVAL: E4(1)-, D2(X)-
            else if (action.match(/^[A-Ea-e][1-5]\(\d\)-$/) || action.match(/^[A-Ea-e][1-5]\(X\)-$/)) {
                const cell = action.substring(0, 2).toUpperCase();
                const $cell = cellCache[cell];

                // Simple removal logic
                if ($cell.attr('data-d') === '1') {
                    $cell.attr('data-d', '0');
                } else {
                    const currentLevel = parseInt($cell.attr('data-b') || '0');
                    $cell.attr('data-b', Math.max(0, currentLevel - 1));
                }
                processed = true;
            }

            // 4. TOKEN MOVEMENT: C3-D4-Yt
            else if (action.match(/^[A-Ea-e][1-5]-[A-Ea-e][1-5]-[WRBYwrby]t$/)) {
                const parts = action.split('-');
                const fromCell = parts[0].toUpperCase();
                const toCell = parts[1].toUpperCase();
                const token = correctPieceCase(parts[2]);

                const $from = cellCache[fromCell];
                const $to = cellCache[toCell];

                let moved = false;

                // Find and remove token from source
                for (let i = 1; i <= 4; i++) {
                    if ($from.attr(`data-t${i}`) === token) {
                        $from.attr(`data-t${i}`, '0');
                        moved = true;
                        break;
                    }
                }

                // Place token in target
                if (moved) {
                    for (let i = 1; i <= 4; i++) {
                        if ($to.attr(`data-t${i}`) === '0') {
                            $to.attr(`data-t${i}`, token);
                            break;
                        }
                    }
                }
                processed = true;
            }

            // 5. WORKER MOVEMENT: D2-D3
            else if (action.match(/^[A-Ea-e][1-5]-[A-Ea-e][1-5]$/)) {
                const parts = action.split('-');
                const fromCell = parts[0].toUpperCase();
                const toCell = parts[1].toUpperCase();

                const $from = cellCache[fromCell];
                const $to = cellCache[toCell];
                const worker = $from.attr('data-w');

                if (worker && worker !== '0') {
                    $to.attr('data-w', worker);
                    $from.attr('data-w', '0');
                    processed = true;
                }
            }

            // 6. REMOVAL: D2-X-Wf, C3-X-Yt
            else if (action.match(/^[A-Ea-e][1-5]-X-[WRBYwrby][fmt]$/)) {
                const parts = action.split('-');
                const cell = parts[0].toUpperCase();
                const piece = correctPieceCase(parts[2]);
                const $cell = cellCache[cell];

                if (piece.endsWith('t')) {
                    // Remove token
                    for (let i = 1; i <= 4; i++) {
                        if ($cell.attr(`data-t${i}`) === piece) {
                            $cell.attr(`data-t${i}`, '0');
                            break;
                        }
                    }
                } else {
                    // Remove worker
                    $cell.attr('data-w', '0');
                }
                processed = true;
            }

            if (!processed) {
                return; // Don't count this in history
            }

            // Save to history (without DOM updates)
            const newState = saveBoardstate();
            newBoardHistory.push(newState);
            newGMessages.push(action);
            historyCounter++;
        });

        // Bulk update history
        if (newBoardHistory.length > 0) {
            bulkUpdateHistory(newBoardHistory, newGMessages);
            historyIndex = 0;  // ← CHANGED: Go to first turn
            isImporting = false;
            drawTestBoard(newBoardHistory[historyIndex]);
        }

    } finally {
        isImporting = false;
    }
}

/**
 * Exports the current board state in JPricey format with tokens and god names
 */
function exportJPricey() {
    try {  // Create the 25-digit board string (A5 to E1)
        const cellOrder = [
            'A5', 'B5', 'C5', 'D5', 'E5',
            'A4', 'B4', 'C4', 'D4', 'E4',
            'A3', 'B3', 'C3', 'D3', 'E3',
            'A2', 'B2', 'C2', 'D2', 'E2',
            'A1', 'B1', 'C1', 'D1', 'E1'
        ];

        let boardString = '';

        // Generate the 25-digit string
        cellOrder.forEach(cellId => {
            const $cell = cellCache[cellId];
            const blocks = parseInt($cell.attr('data-b') || '0');
            const dome = $cell.attr('data-d') === '1';

            if (dome) {
                boardString += '4'; // Dome
            } else {
                boardString += blocks.toString(); // 0-3 blocks
            }
        });

        // Collect all unique worker colors on the board
        const colorsPresent = new Set();

        cellOrder.forEach(cellId => {
            const $cell = cellCache[cellId];
            const worker = $cell.attr('data-w');

            if (worker && worker !== '0') {
                const color = worker[0]; // First character: W, Y, R, B
                colorsPresent.add(color);
            }
        });

        // Check if more than 2 colors are present
        if (colorsPresent.size > 2) {
            alert(`Error: Too many colors present (${Array.from(colorsPresent).join(', ')}). Maximum 2 colors allowed.`);
            return null;
        }

        // Define color lightness order (lightest to darkest)
        const colorOrder = ['W', 'Y', 'R', 'B']; // White > Yellow > Red > Blue

        // Get the colors present in lightness order
        const presentColors = Array.from(colorsPresent).sort((a, b) =>
            colorOrder.indexOf(a) - colorOrder.indexOf(b)
        );

        // Assign colors to players
        let player1Color, player2Color;

        if (presentColors.length === 1) {
            player1Color = presentColors[0];
            player2Color = presentColors[0];
        } else if (presentColors.length === 2) {
            // Lighter color to Player 1, darker color to Player 2
            player1Color = presentColors[0];
            player2Color = presentColors[1];
        } else {
            // No colors present
            player1Color = null;
            player2Color = null;
        }

        // Collect workers and tokens for player 1 (lighter color)
        const player1Workers = [];
        const player1Tokens = [];

        if (player1Color) {
            cellOrder.forEach(cellId => {
                const $cell = cellCache[cellId];
                const worker = $cell.attr('data-w');

                // Check for workers of player 1 color
                if (worker && worker[0] === player1Color) {
                    player1Workers.push(cellId);
                }

                // Check for tokens of player 1 color
                for (let i = 1; i <= 4; i++) {
                    const token = $cell.attr(`data-t${i}`);
                    if (token && token[0] === player1Color && token[1] === 't') {
                        player1Tokens.push(cellId);
                    }
                }
            });
        }

        // Collect workers and tokens for player 2 (darker color)
        const player2Workers = [];
        const player2Tokens = [];

        if (player2Color) {
            cellOrder.forEach(cellId => {
                const $cell = cellCache[cellId];
                const worker = $cell.attr('data-w');

                // Check for workers of player 2 color
                if (worker && worker[0] === player2Color) {
                    player2Workers.push(cellId);
                }

                // Check for tokens of player 2 color
                for (let i = 1; i <= 4; i++) {
                    const token = $cell.attr(`data-t${i}`);
                    if (token && token[0] === player2Color && token[1] === 't') {
                        player2Tokens.push(cellId);
                    }
                }
            });
        }

        // Use actual god names in lowercase for export
        const player1GodName = player1God.toLowerCase();
        const player2GodName = player2God.toLowerCase();

        // Format: boardString/1/godname[tokens]:workers/godname[tokens]:workers
        const player1String = `${player1GodName}${player1Tokens.length > 0 ? `[${player1Tokens.join(',')}]` : ''}:${player1Workers.join(',')}`;
        const player2String = `${player2GodName}${player2Tokens.length > 0 ? `[${player2Tokens.join(',')}]` : ''}:${player2Workers.join(',')}`;
        const exportString = `${boardString}/1/${player1String}/${player2String}`;

        return exportString;
    }
    catch (error) {
        console.error('Export failed:', error);
        showFeedback($exportJPriceyButton, "Export failed", "export AI");
        return null;
    }
}

/**
 * Copies the JPricey format to clipboard
 */
function copyJPriceyExport() {
    const exportString = exportJPricey();
    if (exportString) {
        navigator.clipboard.writeText(exportString).then(() => {
            showFeedback($exportJPriceyButton, `Exported: ${player1God} vs ${player2God}`, "export AI");
        }).catch(err => {
            console.error('Failed to copy: ', err);
        });
    }
}

/**
 * Imports history and appends it to the current history instead of overwriting
 */
function importHistoryAppend(historyString) {
    const format = detectFormat(historyString);

    // Show loading indicator
    $importHistoryButton.text('Importing...').prop('disabled', true);

    // Store current history state
    const currentHistoryLength = boardHistory.length;
    const currentHistoryIndex = historyIndex;

    // Use setTimeout to allow UI to update
    setTimeout(() => {
        try {
            if (format === 'jpricey') {
                importJPriceyHistoryAppend(historyString);

            } else {
                importLegacyHistoryAppend(historyString);

            }
        } catch (error) {
            console.error('Import append failed:', error);
            alert('Import append failed: ' + error.message);

            // Restore original state on error
            historyIndex = currentHistoryIndex;
            if (boardHistory.length > currentHistoryLength) {
                boardHistory.length = currentHistoryLength;
                gMessage.length = currentHistoryLength;
            }
        } finally {
            $importHistoryButton.text('import history').prop('disabled', false);
        }
    }, 10);
}

/**
 * Appends JPricey history to existing history
 */
function importJPriceyHistoryAppend(historyString) {


    isImporting = true;
    batchDrawQueue.clear();

    const startTime = performance.now();

    try {
        // Store the starting point for new history
        const startIndex = boardHistory.length;
        let historyCounter = 0;
        const newBoardHistory = [];
        const newGMessages = [];
        let highlightIndex = -1;

        // Precompute cell order
        const cellOrder = [
            'A5', 'B5', 'C5', 'D5', 'E5',
            'A4', 'B4', 'C4', 'D4', 'E4',
            'A3', 'B3', 'C3', 'D3', 'E3',
            'A2', 'B2', 'C2', 'D2', 'E2',
            'A1', 'B1', 'C1', 'D1', 'E1'
        ];

        // IMPROVED TURN SPLITTING - Split by JPricey format pattern
        let turns = [];

        // Method 1: Split by spaces that are preceded by 25 digits and followed by slash and number
        const turnPattern = /(\d{25}\/\d+\/[^\/]+\/[^\/\s]+)/g;
        const matches = historyString.match(turnPattern);

        if (matches && matches.length > 0) {
            turns = matches;

        } else {
            // Method 2: Split by spaces and filter for valid JPricey format
            turns = historyString.split(/\s+/).filter(turn => {
                const parts = turn.split('/');
                return parts.length >= 4 && parts[0].length === 25 && /^\d+$/.test(parts[0]);
            });

        }

        // Method 3: If still no turns, try to split by lines
        if (turns.length === 0) {
            turns = historyString.split('\n').filter(line => line.trim());

        }



        // Process each turn
        turns.forEach((turnString, index) => {
            let isHighlighted = false;

            if (turnString.startsWith('>')) {
                turnString = turnString.substring(1).trim();
                isHighlighted = true;
                highlightIndex = startIndex + index;
            }

            // Clean up the turn string
            turnString = turnString.replace(/\s+/g, ' ').trim();

            const parts = turnString.split('/');

            if (parts.length < 4) {

                return;
            }

            const boardString = parts[0].trim();
            const turnNumber = parts[1].trim();
            const player1Data = parts[2].trim();
            const player2Data = parts[3].trim();

            // Validate board string
            if (boardString.length !== 25 || !/^\d+$/.test(boardString)) {

                return;
            }

            // Clear the board for this state (fast version)
            clearBoardFast();

            // Process the 25-digit board string
            for (let i = 0; i < 25; i++) {
                const cellId = cellOrder[i];
                const level = parseInt(boardString[i]);
                const $cell = cellCache[cellId];

                if (!isNaN(level)) {
                    if (level === 0) {
                        $cell.attr('data-b', '0').attr('data-d', '0');
                    } else if (level >= 1 && level <= 3) {
                        $cell.attr('data-b', level.toString()).attr('data-d', '0');
                    } else if (level === 4) {
                        $cell.attr('data-b', '3').attr('data-d', '1');
                    }
                }
            }

            // Process both players and capture god names
            const player1GodName = processPlayerData(player1Data, 'white');
            const player2GodName = processPlayerData(player2Data, 'blue');

            // Set god names for this turn
            setGodNames(player1GodName, player2GodName, true);

            // Save the state to history (without DOM updates)
            const newState = saveBoardstate();
            let actionText = `Turn ${turnNumber}`;
            if (isHighlighted) {
                actionText = `→ ${actionText}`;
            }

            newBoardHistory.push(newState);
            newGMessages.push(actionText);
            historyCounter++;
        });




        // Append new history to existing history
        boardHistory.push(...newBoardHistory);
        gMessage.push(...newGMessages);

        // Set highlight index if found, otherwise go to FIRST of new turns
        if (highlightIndex !== -1 && highlightIndex < boardHistory.length) {
            historyIndex = highlightIndex;
        } else {
            historyIndex = startIndex - 1;  // Stay at current state before appended turns
        }

        // Draw final state
        if (boardHistory.length > 0) {

            isImporting = false;
            drawTestBoard(boardHistory[historyIndex]);
        }

    } catch (error) {
        console.error('❌ ERROR in importJPriceyHistoryAppend:', error);
        throw error;
    } finally {
        isImporting = false;
        const endTime = performance.now();
        const duration = (endTime - startTime).toFixed(2);


    }

    // Reuse the existing processPlayerData function from importJPriceyHistory
    function processPlayerData(playerData, color) {
        // ... (same implementation as in importJPriceyHistory)
        if (!playerData) {
            return 'mortal';
        }

        let godName = 'mortal';
        let workersString = '';
        let tokens = [];

        // Case 1: Has brackets [tokens]
        if (playerData.includes('[') && playerData.includes(']')) {
            const bracketStart = playerData.indexOf('[');
            const bracketEnd = playerData.indexOf(']');

            godName = playerData.substring(0, bracketStart);
            const bracketContent = playerData.substring(bracketStart + 1, bracketEnd);
            const afterBracket = playerData.substring(bracketEnd + 1);

            if (afterBracket.startsWith(':')) {
                workersString = afterBracket.substring(1);
            } else {
                workersString = afterBracket;
            }

            // Parse tokens from bracket content
            if (bracketContent.includes('|')) {
                const [level, tokensString] = bracketContent.split('|');
                tokens = tokensString.split(',').map(cell => cell.trim()).filter(cell =>
                    cell && cell.match(/^[A-Ea-e][1-5]$/i)
                );
            } else {
                tokens = bracketContent.split(',').map(cell => cell.trim()).filter(cell =>
                    cell && cell.match(/^[A-Ea-e][1-5]$/i)
                );
            }
        }
        // Case 2: Has colon but no brackets (just workers)
        else if (playerData.includes(':')) {
            const colonIndex = playerData.indexOf(':');
            godName = playerData.substring(0, colonIndex);
            workersString = playerData.substring(colonIndex + 1);
        }
        // Case 3: No special notation (just workers or just god name)
        else {
            if (playerData.includes(',')) {
                godName = 'mortal';
                workersString = playerData;
            } else {
                godName = playerData;
                workersString = '';
            }
        }

        // Parse and place workers
        if (workersString) {
            const workerCells = workersString.split(',').map(cell => cell.trim()).filter(cell =>
                cell && cell.match(/^[A-Ea-e][1-5]$/i)
            );

            workerCells.forEach((cellId, workerIndex) => {
                const cleanCellId = cellId.toUpperCase();
                const $cell = cellCache[cleanCellId];

                if ($cell && $cell.length > 0) {
                    let workerType = color === 'white' ? 'Wm' : 'Bm';
                    $cell.attr('data-w', workerType);
                }
            });
        }

        // Place tokens
        if (tokens.length > 0) {
            tokens.forEach((cellId) => {
                const cleanCellId = cellId.toUpperCase();
                const $cell = cellCache[cleanCellId];

                if ($cell && $cell.length > 0) {
                    const tokenType = color === 'white' ? 'Wt' : 'Bt';

                    // Find empty token slot
                    for (let i = 1; i <= 4; i++) {
                        if ($cell.attr(`data-t${i}`) === '0') {
                            $cell.attr(`data-t${i}`, tokenType);
                            break;
                        }
                    }
                }
            });
        }

        return godName;
    }
}

/**
 * Appends legacy history to existing history - enhanced for numbered format
 */
function importLegacyHistoryAppend(historyString) {
    isImporting = true;
    batchDrawQueue.clear();

    try {
        // Store the starting point for new history
        const startIndex = boardHistory.length;
        let historyCounter = 0;
        const newBoardHistory = [];
        const newGMessages = [];



        // FIX: We need to decode URI component BUT preserve % as delimiter
        // First, replace % delimiters with a temporary marker
        const tempMarker = '___TEMP_DELIMITER___';
        const stringWithTempMarkers = historyString.replace(/%/g, tempMarker);

        // Then decode the URI component
        const decodedString = decodeURIComponent(stringWithTempMarkers);

        // Finally, restore % delimiters
        const decodedHistory = decodedString.replace(new RegExp(tempMarker, 'g'), '%');


        // NEW PARSING: Handle percent-separated format like "E1(2)%A3-A2%A3(X)%D3-D4"
        const actions = [];

        // Method 1: Split by percent for the new format
        const percentActions = decodedHistory.split('%').map(action => action.trim()).filter(action =>
            action && action.length > 1
        );

        if (percentActions.length > 0) {

            actions.push(...percentActions);
        } else {
            // Method 2: Fallback to comma-separated (backward compatibility)
            const commaActions = decodedHistory.split(',').map(action => action.trim()).filter(action =>
                action && action.length > 1
            );
            if (commaActions.length > 0) {

                actions.push(...commaActions);
            } else {
                // Method 3: Fallback to numbered pattern parsing
                const turnPattern = /(\d+)\.\s+([A-Ea-e][1-5].*?)(?=\s+\d+\.\s+|$)/g;
                let match;

                while ((match = turnPattern.exec(decodedHistory)) !== null) {
                    const turnNumber = match[1];
                    const action = match[2].trim();
                    if (action && action.length > 1) {
                        actions.push(action);

                    }
                }
            }
        }

        // Method 4: If still no actions found, try simple splitting by spaces
        if (actions.length === 0) {

            // Split by spaces and look for valid game actions
            const parts = decodedHistory.split(/\s+/).filter(part => {
                // Look for patterns like: E1(2), A3-A2, A3(X), etc.
                return part.match(/^[A-Ea-e][1-5]/) &&
                    (part.match(/^[A-Ea-e][1-5]-[A-Ea-e][1-5]$/) || // movement
                        part.match(/^[A-Ea-e][1-5]\([X0-9]\)/) || // building
                        part.match(/^[A-Ea-e][1-5]-[A-Ea-e][1-5]-[WRBYwrby][fmt]$/) || // token movement
                        part.match(/^[A-Ea-e][1-5]-[WRBYwrby][fmt]$/)); // placement
            });

            actions.push(...parts);

        }



        // Helper function to convert piece to correct case
        function correctPieceCase(piece) {
            if (piece && piece.length === 2) {
                const firstChar = piece[0].toUpperCase();
                const secondChar = piece[1].toLowerCase();
                return firstChar + secondChar;
            }
            return piece;
        }

        // Process each action
        actions.forEach((action, index) => {

            let processed = false;

            // Clean the action
            action = action.trim();

            // 1. DIRECT PLACEMENT: D2-Wf, C3-Yt, A5-Ym
            if (action.match(/^[A-Ea-e][1-5]-[WRBYwrby][fmt]$/)) {
                const [cell, piece] = action.split('-');
                const $cell = cellCache[cell.toUpperCase()];
                const correctedPiece = correctPieceCase(piece);

                if ($cell && $cell.length) {
                    if (correctedPiece.endsWith('t')) {
                        // Token placement
                        for (let i = 1; i <= 4; i++) {
                            if ($cell.attr(`data-t${i}`) === '0') {
                                $cell.attr(`data-t${i}`, correctedPiece);
                                break;
                            }
                        }
                    } else {
                        // Worker placement
                        $cell.attr('data-w', correctedPiece);
                    }
                    processed = true;

                }

                // 2. BUILDING: E1(2), D2(X)
            } else if (action.match(/^[A-Ea-e][1-5]\(\d\)$/) || action.match(/^[A-Ea-e][1-5]\(X\)$/)) {
                const cell = action.substring(0, 2).toUpperCase();
                const content = action.substring(3, action.length - 1); // Get content inside parentheses
                const $cell = cellCache[cell];

                if ($cell && $cell.length) {
                    if (content === 'X') {
                        $cell.attr('data-d', '1');
                    } else {
                        $cell.attr('data-b', content).attr('data-d', '0');
                    }
                    processed = true;

                }

                // 3. BUILDING REMOVAL: E4(1)-, D2(X)-
            } else if (action.match(/^[A-Ea-e][1-5]\(\d\)-$/) || action.match(/^[A-Ea-e][1-5]\(X\)-$/)) {
                const cell = action.substring(0, 2).toUpperCase();
                const $cell = cellCache[cell];

                if ($cell && $cell.length) {
                    // Simple removal logic
                    if ($cell.attr('data-d') === '1') {
                        $cell.attr('data-d', '0');
                    } else {
                        const currentLevel = parseInt($cell.attr('data-b') || '0');
                        $cell.attr('data-b', Math.max(0, currentLevel - 1));
                    }
                    processed = true;

                }

                // 4. TOKEN MOVEMENT: C3-D4-Yt
            } else if (action.match(/^[A-Ea-e][1-5]-[A-Ea-e][1-5]-[WRBYwrby]t$/)) {
                const parts = action.split('-');
                const fromCell = parts[0].toUpperCase();
                const toCell = parts[1].toUpperCase();
                const token = correctPieceCase(parts[2]);

                const $from = cellCache[fromCell];
                const $to = cellCache[toCell];

                if ($from && $from.length && $to && $to.length) {
                    let moved = false;

                    // Find and remove token from source
                    for (let i = 1; i <= 4; i++) {
                        if ($from.attr(`data-t${i}`) === token) {
                            $from.attr(`data-t${i}`, '0');
                            moved = true;
                            break;
                        }
                    }

                    // Place token in target
                    if (moved) {
                        for (let i = 1; i <= 4; i++) {
                            if ($to.attr(`data-t${i}`) === '0') {
                                $to.attr(`data-t${i}`, token);
                                break;
                            }
                        }
                    }
                    processed = true;

                }

                // 5. WORKER MOVEMENT: A3-A2, D3-D4, A2-B1, etc.
            } else if (action.match(/^[A-Ea-e][1-5]-[A-Ea-e][1-5]$/)) {
                const parts = action.split('-');
                const fromCell = parts[0].toUpperCase();
                const toCell = parts[1].toUpperCase();

                const $from = cellCache[fromCell];
                const $to = cellCache[toCell];

                if ($from && $from.length && $to && $to.length) {
                    const worker = $from.attr('data-w');

                    if (worker && worker !== '0') {
                        $to.attr('data-w', worker);
                        $from.attr('data-w', '0');
                        processed = true;

                    } else {

                    }
                }

                // 6. REMOVAL: D2-X-Wf, C3-X-Yt
            } else if (action.match(/^[A-Ea-e][1-5]-X-[WRBYwrby][fmt]$/)) {
                const parts = action.split('-');
                const cell = parts[0].toUpperCase();
                const piece = correctPieceCase(parts[2]);
                const $cell = cellCache[cell];

                if ($cell && $cell.length) {
                    if (piece.endsWith('t')) {
                        // Remove token
                        for (let i = 1; i <= 4; i++) {
                            if ($cell.attr(`data-t${i}`) === piece) {
                                $cell.attr(`data-t${i}`, '0');
                                break;
                            }
                        }
                    } else {
                        // Remove worker
                        $cell.attr('data-w', '0');
                    }
                    processed = true;

                }
            }

            if (processed) {
                // Save to history (without DOM updates)
                const newState = saveBoardstate();
                newBoardHistory.push(newState);
                newGMessages.push(action);
                historyCounter++;

            } else {

            }
        });

        // Append new history to existing history
        if (newBoardHistory.length > 0) {

            boardHistory.push(...newBoardHistory);
            gMessage.push(...newGMessages);
            historyIndex = startIndex - 1;
            isImporting = false;
            drawTestBoard(boardHistory[historyIndex]);
            updateHistoryItems();
        } else {

            isImporting = false;
        }

    } catch (error) {
        console.error('❌ Error in importLegacyHistoryAppend:', error);
        isImporting = false;
    }
}



/* function screenshotBoard() {
    const now = new Date();
    let name = "sbs " + now.toLocaleString() + ".png";

    // Store original size and temporarily set to 100% for screenshot
    const originalSize = $gameBoardTable.css('width');
    const originlMargin = $gameBoardTable.css('margin');

    $gameBoardTable.css('width', '500px');
    $gameBoardTable.css('margin', '');
    // Force a reflow to ensure the DOM updates
    $gameBoardTable[0].offsetHeight;

    domtoimage.toPng($gameBoardTable[0])
        .then(function (dataUrl) {
            // Restore original size
            $gameBoardTable.css('width', originalSize);
            $gameBoardTable.css('margin', originlMargin);
            // Create a download link
            const link = document.createElement('a');
            link.download = name;
            link.href = dataUrl;
            link.click();
            $thElements.css("background-color", "#1a1a1a").css("color", "#e0e0e0");
        })
        .catch(function (error) {
            console.error('Error capturing element:', error);
            // Restore original size even on error
            $gameBoardTable.css('width', originalSize);
            $gameBoardTable.css('margin', originlMargin);
            $thElements.css("background-color", "#1a1a1a").css("color", "#e0e0e0");
        });
} */

function screenshotBoard() {
    const now = new Date();
    let name = "sbs " + now.toLocaleString() + ".png";

    // Add screenshot class instead of inline styles
    $gameBoardTable.addClass('screenshot-mode');
    updateTableFontSize();


    // Force a reflow to ensure the DOM updates
    $gameBoardTable[0].offsetHeight;

    domtoimage.toPng($gameBoardTable[0])
        .then(function (dataUrl) {
            // Remove screenshot class to restore original styles
            $gameBoardTable.removeClass('screenshot-mode');
            updateTableFontSize();
            // Create a download link
            const link = document.createElement('a');
            link.download = name;
            link.href = dataUrl;
            link.click();
            $thElements.css("background-color", "#1a1a1a").css("color", "#e0e0e0");
        })
        .catch(function (error) {
            console.error('Error capturing element:', error);
            // Remove screenshot class even on error
            $gameBoardTable.removeClass('screenshot-mode');
            updateTableFontSize();
        });
}


function hideToolbox() {
    $('.toolbox').toggle();

    // Toggle eye icons
    const $button = $('#hideButton');
    const $openEye = $button.find('.eye-icon.open');
    const $closedEye = $button.find('.eye-icon.closed');

    if ($('.toolbox').is(':visible')) {
        // Toolbox is visible - show open eye
        $openEye.show();
        $closedEye.hide();
        $openEye.attr('alt', 'Hide toolbox');
    } else {
        // Toolbox is hidden - show closed eye
        $openEye.hide();
        $closedEye.show();
        $closedEye.attr('alt', 'Show toolbox');
    }
}

/**
 * Makes player god displays clickable for direct god selection and shows power on hover
 */
function setupClickableGods() {
    $player1GodDisplay.off('click.godSelect');
    $player2GodDisplay.off('click.godSelect');
    $(document).off('click.godSelect');

    // Update god display titles with current powers
    updateGodDisplayTitles();

    // Make player god displays clickable
    $player1GodDisplay.off('click').on('click', function () {
        showGodSelection(1, player1God);
    });

    $player2GodDisplay.off('click').on('click', function () {
        showGodSelection(2, player2God);
    });

    // Update the display to show they're clickable
    $player1GodDisplay.css('cursor', 'pointer');
    $player2GodDisplay.css('cursor', 'pointer');
}

/**
 * Updates the title attributes for god displays with current power text
 */
function updateGodDisplayTitles() {
    const god1 = getGodByName(player1God);
    const god2 = getGodByName(player2God);

    $player1GodDisplay.attr('title', `${god1.power}\n\n click to change god`);
    $player2GodDisplay.attr('title', `${god2.power}\n\n click to change god`);
}

/**
 * Shows god selection for a specific player with hover tooltips
 */
function showGodSelection(playerNumber, currentGod) {
    $('#godSelectPanel').remove();
    $(document).off('click.godSelect');
    // Create selection panel
    const $panel = $('<div id="godSelectPanel"></div>');
    let html = `<div style="padding: 10px; background: #2a2a2a; border: 1px solid #555; max-height: 400px; overflow-y: auto; width: 350px;">
        <div style="margin-bottom: 10px; font-size: 16px;"><strong>Player ${playerNumber} - Select God</strong></div>
        <div style="margin-bottom: 10px; font-size: 12px; color: #ccc;">Hover over god names to see their powers</div>`;

    // Add custom option
    html += `<div class="god-option" data-god="custom" style="padding: 8px; margin: 2px; cursor: pointer; background: ${!getGodNames().includes(currentGod) ? '#BF4B4B' : '#3a3a3a'}; border-radius: 4px;" title="Enter a custom god name">Custom...</div>`;

    // Add all gods with tooltip attributes
    GOD_LIST.forEach(god => {
        const isCurrent = god.name === currentGod;
        html += `<div class="god-option" data-god="${god.name}" 
                 style="padding: 8px; margin: 2px; cursor: pointer; background: ${isCurrent ? '#BF4B4B' : '#3a3a3a'}; border-radius: 4px;"
                 title="${god.power}">
            <strong>${god.name}</strong>
        </div>`;
    });

    html += `</div>`;
    $panel.html(html);

    // Position near the clicked element
    const $target = playerNumber === 1 ? $player1GodDisplay : $player2GodDisplay;
    const offset = $target.offset();
    $panel.css({
        position: 'absolute',
        left: offset.left + 'px',
        top: (offset.top + $target.outerHeight()) + 'px',
        'z-index': 1000
    });

    $('body').append($panel);

    // Handle selection
    $panel.on('click', '.god-option', function () {
        const selectedGod = $(this).data('god');

        if (selectedGod === 'custom') {
            const customName = prompt('Enter custom god name:', !getGodNames().includes(currentGod) ? currentGod : '');
            if (customName !== null) {
                setPlayerGod(playerNumber, customName.trim());
            }
        } else {
            setPlayerGod(playerNumber, selectedGod);
        }

        $panel.remove();
    });

    // Add hover effect for better UX
    $panel.on('mouseenter', '.god-option', function () {
        if (!$(this).hasClass('god-option-active')) {
            $(this).css('background-color', '#555');
        }
    }).on('mouseleave', '.god-option', function () {
        if (!$(this).hasClass('god-option-active')) {
            const isCurrent = $(this).data('god') === currentGod;
            $(this).css('background-color', isCurrent ? '#BF4B4B' : '#3a3a3a');
        }
    });

    // Close when clicking outside - use named function for proper cleanup
    function closePanel(e) {
        if (!$(e.target).closest('#godSelectPanel').length && !$(e.target).is($target)) {
            $panel.remove();
            $(document).off('click.godSelect', closePanel);
        }
    }

    $(document).on('click.godSelect', closePanel);
}

/**
 * Sets god for a specific player
 */
function setPlayerGod(playerNumber, godName) {
    const formattedGod = formatGodName(godName);

    if (playerNumber === 1) {
        player1God = formattedGod;
    } else {
        player2God = formattedGod;
    }

    updateGodDisplay(); // This will update both text and titles
    writeURL(); // Update URL with new god names
}

/**
 * Updates the god display in the UI and their title attributes
 */
function updateGodDisplay() {
    $player1GodDisplay.text(player1God);
    $player2GodDisplay.text(player2God);

    // Update the title attributes with current powers
    updateGodDisplayTitles();
}

/**
 * Formats a god name by removing leading # and capitalizing first letter
 */
function formatGodName(godName) {
    if (!godName || godName.toLowerCase() === 'mortal') return "Mortal";

    // Remove leading # if present
    let formatted = godName.replace(/^#+/, '');

    // Capitalize first letter and make the rest lowercase
    if (formatted.length > 0) {
        formatted = formatted.charAt(0).toUpperCase() + formatted.slice(1).toLowerCase();
    }

    // Check if this matches any known god name
    const knownGod = GOD_LIST.find(god =>
        god.name.toLowerCase() === formatted.toLowerCase()
    );

    return knownGod ? knownGod.name : formatted || "Mortal";
}

/**
 * Sets god names from import data and updates display without triggering URL update
 */
function setGodNames(god1, god2, skipUrlUpdate = false) {
    player1God = formatGodName(god1) || "Mortal";
    player2God = formatGodName(god2) || "Mortal";
    updateGodDisplay();

    // Only update URL if explicitly requested (not during imports)
    if (!skipUrlUpdate) {
        writeURL();
    }
}


// Function to calculate and set TH font size
function updateTableFontSize() {
    if (!hideCoordinates) {
        $('td').css({
            'width': '18%',
            'height': '18%'
        });
        const $table = $('#gameBoardtable');
        const $firstTd = $table.find('td').first();

        if ($firstTd.length) {
            const tdWidth = $firstTd.width();
            // Set font size to 20% of TD width for good visibility
            const fontSize = Math.max(6, tdWidth * 0.25); // Minimum 6px, but responsive
            $('th').css('font-size', fontSize + 'px');
        }
        $toggleCoordinatesButton.html('<span id="coordinatesStatus">#</span>');
    }
    else {
        $('th').css('font-size', '0px');
        $('td').css({
            'width': '20%',
            'height': '20%'
        });
        // Update button text/icon
        $toggleCoordinatesButton.html('<span id="coordinatesStatus">#</span>');
    }
}

function toggleTdCoordinates() {
    hideCoordinates = !hideCoordinates;

    updateTableFontSize();
    saveCoordinatePreference();
}

function saveCoordinatePreference() {
    localStorage.setItem('santoriniHideCoordinates', hideCoordinates.toString());
}

function loadCoordinatePreference() {
    const savedPreference = localStorage.getItem('santoriniHideCoordinates');
    if (savedPreference !== null) {
        hideCoordinates = (savedPreference === 'true');

        // Apply the saved preference
        updateTableFontSize();
    }
}

// Board size control functions
function handleBoardSizeChange() {
    const size = $(this).val();
    setBoardSize(size);
    saveBoardSize(size);
}

// Call this function when board size changes
function setBoardSize(size) {
    $gameBoardTable.css('width', size + '%');
    const tableWidth = $gameBoardTable.width();
    $('.coordinates-row').css('width', tableWidth);
    $boardSizeValue.html((size < 100 ? '&nbsp;' : '') + size + '%');


    updateTableFontSize();
}

function saveBoardSize(size) {
    localStorage.setItem('santoriniBoardSize', size);
}

function loadBoardSize() {
    const savedSize = localStorage.getItem('santoriniBoardSize');
    if (savedSize) {
        $boardSizeSlider.val(savedSize);
        setBoardSize(savedSize);
    }
}

function resetBoardSize() {
    $boardSizeSlider.val(100);
    setBoardSize(100);
    saveBoardSize(100);
}

// Layout

function setColumnLayout(isStacked) {
    if (isStacked === 'on') {
        // Set responsive styles
        $('[class*="col-"]').css('width', '100%');
        $('table').css('margin', 'auto');
        $('.toolbox').css('text-align', 'center');
        $('.board-size-control').css('text-align', 'center');
        $('.touchDiv').css('text-align', 'center');
        $columnsStatus.html('=');
    } else if (isStacked === 'off') {
        // Remove responsive styles - restore original layout (let CSS take over)
        $('[class*="col-"]').css('width', '');
        $('table').css('margin', '');
        $('.board-size-control').css('text-align', '');
        $('.touchDiv').css('text-align', '');
        $('.toolbox').css('text-align', '');
        $columnsStatus.html('||');
    }
    // Only save preference if we're explicitly setting a state
    if (isStacked === 'on' || isStacked === 'off') {
        saveColumnPreference(isStacked);
    }
}

function toggleColumnWidths() {
    const currentPreference = localStorage.getItem('santoriniStackColumns');
    const areColumnsStacked = currentPreference === 'on';

    // Toggle to the opposite state
    setColumnLayout(areColumnsStacked ? 'off' : 'on');
    updateTableFontSize();
}

function saveColumnPreference(isStacked) {
    localStorage.setItem('santoriniStackColumns', isStacked);
}

function loadColumnPreference() {
    const savedPreference = localStorage.getItem('santoriniStackColumns');

    if (savedPreference === 'on' || savedPreference === 'off') {
        // Only apply saved preference if it exists
        setColumnLayout(savedPreference);
    }
    // If no preference exists, do nothing - let CSS handle the layout
}

/**
 * Toggles the history panel visibility
 */
function toggleHistoryPanel() {
    if ($historyPanel.is(':visible')) {
        // Hide the history panel
        $historyPanel.hide();
        $toggleHistoryButton.text('h');
        // Save preference
        localStorage.setItem('santoriniHistoryVisible', 'false');
    } else {
        // Show the history panel
        $historyPanel.show();
        $toggleHistoryButton.text('s');
        // Save preference
        localStorage.setItem('santoriniHistoryVisible', 'true');
    }
}

/**
 * Loads history panel preference
 */
function loadHistoryPreference() {
    const savedPreference = localStorage.getItem('santoriniHistoryVisible');
    if (savedPreference === 'false') {
        // Hide history panel on load
        $historyPanel.hide();
        $toggleHistoryButton.text('h');
    } else {
        // Show history panel (default)
        $historyPanel.show();
        $toggleHistoryButton.text('s');
    }
}


// cleanup function
function cleanup() {
    $(document).off('keydown');
    $body.off('dragstart dragstop');
    $dropZones.off('wheel mousedown');
    $historyItems.off('click.history');
    batchDrawQueue.clear();
    cellCache = {};

}

// Call on page unload
$(window).on('beforeunload', cleanup);

/**
 * Debug function to monitor event handler counts and memory usage
 */
function monitorEventHandlers() {
    if (console && console.log) {
        try {
            const events = $._data(document, 'events') || {};
            let totalHandlers = 0;

            Object.keys(events).forEach(eventType => {
                totalHandlers += events[eventType].length;
            });






            // Check for potential leaks
            if (totalHandlers > 100) {
                console.warn('High number of event handlers detected - potential leak');
            }
        } catch (e) {

        }
    }
}