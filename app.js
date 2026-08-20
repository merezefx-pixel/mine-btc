/* ==========================================
   MINE BTC
   FRONTEND MINING SIMULATION
========================================== */


/* ==========================================
   CONFIGURATION
========================================== */

const CONFIG = {

  // Free mining reward
  // 0.000000001 BTC every 10 seconds

  baseCycleReward: 0.000000001,

  cycleSeconds: 10,

  baseHashrate: 125,

  btcPrice: 105000

};


/* ==========================================
   STATE
========================================== */

let state = {

  balance: 0,

  mining: false,

  multiplier: 1,

  blocks: 0,

  sessionSeconds: 0,

  cycleProgress: 0,

  lastTimestamp: null

};


/* ==========================================
   LOAD SAVED DATA
========================================== */

function loadState() {

  const saved =
    localStorage.getItem("mineBTCState");

  if (!saved) {
    return;
  }

  try {

    const savedState =
      JSON.parse(saved);

    state = {
      ...state,
      ...savedState
    };

  } catch (error) {

    console.log(
      "Could not load saved data."
    );

  }

}


/* ==========================================
   SAVE DATA
========================================== */

function saveState() {

  localStorage.setItem(
    "mineBTCState",
    JSON.stringify(state)
  );

}


/* ==========================================
   ELEMENTS
========================================== */

const balanceElement =
  document.getElementById("balance");

const usdElement =
  document.getElementById("usdValue");

const hashrateElement =
  document.getElementById("hashrate");

const speedElement =
  document.getElementById("speed");

const sessionElement =
  document.getElementById("sessionTime");

const blocksElement =
  document.getElementById("blocks");

const multiplierElement =
  document.getElementById("multiplier");

const countdownElement =
  document.getElementById("countdown");

const progressFill =
  document.getElementById("progressFill");

const mineButton =
  document.getElementById("mineButton");

const statusText =
  document.getElementById("statusText");

const statusDot =
  document.getElementById("statusDot");

const miningOrb =
  document.getElementById("miningOrb");

const activityList =
  document.getElementById("activityList");


/* ==========================================
   WITHDRAWAL ELEMENTS
========================================== */

const networkButtons =
  document.querySelectorAll(
    ".network-option"
  );

const walletArea =
  document.getElementById(
    "walletArea"
  );

const amountArea =
  document.getElementById(
    "amountArea"
  );

const walletAddress =
  document.getElementById(
    "walletAddress"
  );

const withdrawAmount =
  document.getElementById(
    "withdrawAmount"
  );

const withdrawButton =
  document.getElementById(
    "withdrawButton"
  );

const withdrawSuccess =
  document.getElementById(
    "withdrawSuccess"
  );

const rulesButton =
  document.getElementById(
    "rulesButton"
  );

const rules =
  document.getElementById(
    "rules"
  );


let selectedNetwork = null;


/* ==========================================
   FORMAT BTC
========================================== */

function formatBTC(value) {

  return Number(value).toFixed(9);

}


/* ==========================================
   USD VALUE
========================================== */

function getUSDValue() {

  return (
    state.balance *
    CONFIG.btcPrice
  );

}


/* ==========================================
   FORMAT TIME
========================================== */

function formatTime(seconds) {

  seconds =
    Math.floor(seconds);

  const hours =
    Math.floor(
      seconds / 3600
    );

  const minutes =
    Math.floor(
      (seconds % 3600) / 60
    );

  const secs =
    seconds % 60;

  return (

    String(hours).padStart(2, "0")
    + ":" +
    String(minutes).padStart(2, "0")
    + ":" +
    String(secs).padStart(2, "0")

  );

}


/* ==========================================
   UPDATE UI
========================================== */

function updateUI() {

  balanceElement.textContent =
    formatBTC(
      state.balance
    );


  usdElement.textContent =
    getUSDValue().toFixed(2);


  const cycleReward =

    CONFIG.baseCycleReward *
    state.multiplier;


  speedElement.textContent =
    formatBTC(
      cycleReward
    );


  hashrateElement.textContent =
    Math.round(
      CONFIG.baseHashrate *
      state.multiplier
    );


  sessionElement.textContent =
    formatTime(
      state.sessionSeconds
    );


  blocksElement.textContent =
    state.blocks;


  multiplierElement.textContent =
    state.multiplier.toFixed(2)
    + "x";


  const progress =

    Math.min(

      state.cycleProgress /
      CONFIG.cycleSeconds,

      1

    );


  progressFill.style.width =
    (progress * 100) + "%";


  if (state.mining) {

    const remaining =

      Math.max(

        0,

        Math.ceil(

          CONFIG.cycleSeconds -
          state.cycleProgress

        )

      );


    countdownElement.textContent =
      remaining;

  } else {

    countdownElement.textContent =
      CONFIG.cycleSeconds;

  }


  /* ========================================
     MINING ACTIVE UI
  ======================================== */

  if (state.mining) {

    statusText.textContent =
      "MINING";

    statusText.style.color =
      "#54eaff";

    statusDot.style.background =
      "#54eaff";

    statusDot.style.boxShadow =
      "0 0 10px #54eaff";


    mineButton.innerHTML = `

      <span class="button-icon">

        <svg viewBox="0 0 24 24">

          <rect
            x="7"
            y="7"
            width="10"
            height="10"
            rx="1"
          />

        </svg>

      </span>

      STOP MINING

    `;


    miningOrb.classList.add(
      "mining-active"
    );


  } else {

    statusText.textContent =
      "OFFLINE";

    statusText.style.color =
      "";

    statusDot.style.background =
      "";

    statusDot.style.boxShadow =
      "";


    mineButton.innerHTML = `

      <span class="button-icon">

        <svg viewBox="0 0 24 24">

          <path d="M4 20l9-9"/>

          <path d="M13 11l2-6 5 5-6 2"/>

          <path d="M4 20l4-1-3-3-1 4z"/>

        </svg>

      </span>

      START MINING

    `;


    miningOrb.classList.remove(
      "mining-active"
    );

  }

}


/* ==========================================
   START / STOP MINING
========================================== */

mineButton.addEventListener(

  "click",

  function () {

    state.mining =
      !state.mining;


    if (state.mining) {

      state.lastTimestamp =
        Date.now();


      addActivity(

        "Mining started",

        "10-second mining cycle started."

      );


    } else {

      state.lastTimestamp =
        null;


      addActivity(

        "Mining stopped",

        "Mining session paused."

      );

    }


    saveState();

    updateUI();

  }

);


/* ==========================================
   MINING ENGINE
========================================== */

function miningLoop() {

  if (state.mining) {

    const now =
      Date.now();


    if (
      state.lastTimestamp === null
    ) {

      state.lastTimestamp =
        now;

    }


    const elapsed =

      (
        now -
        state.lastTimestamp
      ) / 1000;


    if (elapsed > 0) {

      state.cycleProgress +=
        elapsed;


      state.sessionSeconds +=
        elapsed;


      state.lastTimestamp =
        now;


      /* ====================================
         COMPLETE MINING CYCLE
      ==================================== */

      if (

        state.cycleProgress >=
        CONFIG.cycleSeconds

      ) {

        const completedCycles =

          Math.floor(

            state.cycleProgress /
            CONFIG.cycleSeconds

          );


        const rewardPerCycle =

          CONFIG.baseCycleReward *
          state.multiplier;


        const totalReward =

          rewardPerCycle *
          completedCycles;


        state.balance +=
          totalReward;


        state.blocks +=
          completedCycles;


        state.cycleProgress -=

          completedCycles *
          CONFIG.cycleSeconds;


        addActivity(

          "Mining cycle complete",

          "+" +
          formatBTC(totalReward) +
          " BTC"

        );


        saveState();

      }

    }

  }


  updateUI();


  setTimeout(

    miningLoop,

    100

  );

}


/* ==========================================
   ACTIVITY LOG
========================================== */

function addActivity(
  title,
  description
) {

  const activity =
    document.createElement(
      "div"
    );


  activity.className =
    "activity";


  activity.innerHTML = `

    <span class="activity-dot"></span>

    <div>

      <strong>
        ${title}
      </strong>

      <small>
        ${description}
      </small>

    </div>

    <time>
      Now
    </time>

  `;


  activityList.prepend(
    activity
  );


  while (

    activityList.children.length >
    5

  ) {

    activityList.removeChild(
      activityList.lastChild
    );

  }

}


/* ==========================================
   BOOST SYSTEM
========================================== */

const boostButtons =
  document.querySelectorAll(
    ".boost-option"
  );


boostButtons.forEach(

  function (button) {

    button.addEventListener(

      "click",

      function () {

        const boost =

          Number(
            button.dataset.boost
          );


        state.multiplier =
          boost;


        boostButtons.forEach(

          function (item) {

            item.classList.remove(
              "selected"
            );

          }

        );


        button.classList.add(
          "selected"
        );


        addActivity(

          "Boost selected",

          boost +
          "x simulation boost"

        );


        saveState();

        updateUI();

      }

    );

  }

);




/* ==========================================
   WITHDRAWAL NETWORK SELECTION
========================================== */

networkButtons.forEach(

  function (button) {

    button.addEventListener(

      "click",

      function () {

        networkButtons.forEach(

          function (item) {

            item.classList.remove(
              "selected"
            );

          }

        );
/* ==========================================
   REAL GOOGLE LOGIN
========================================== */

const googleLogin =
  document.getElementById(
    "googleLogin"
  );


if (googleLogin) {
  
  googleLogin.addEventListener(
    
    "click",
    
    async function() {
      
      try {
        
        /*
          Firebase was loaded by index.html.
        */
        
        if (!window.mineBTCAuth) {
          
          alert(
            "Firebase is not ready yet."
          );
          
          return;
          
        }
        
        
        const {
          
          auth,
          provider,
          signInWithRedirect
          
        } = window.mineBTCAuth;
        
        
        /*
          Open the real Google account
          sign-in page.
        */
        
        await signInWithRedirect(
          
          auth,
          provider
          
        );
        
        
      } catch (error) {
        
        console.error(
          "Google sign-in error:",
          error
        );
        
        alert(
          "Google sign-in could not start."
        );
        
      }
      
    }
    
  );
  
}
/* ==========================================
   CHECK GOOGLE LOGIN
========================================== */

function checkGoogleLogin() {

  if (!window.mineBTCAuth) {
    console.log("Firebase is not ready.");
    return;
  }

  const {
    auth,
    onAuthStateChanged
  } = window.mineBTCAuth;


  onAuthStateChanged(
    auth,
    function(user) {

      if (user) {

        console.log(
          "Google login successful:",
          user.email
        );

        localStorage.setItem(
          "mineBTCUser",
          JSON.stringify({

            uid: user.uid,

            name:
              user.displayName || "",

            email:
              user.email || "",

            photo:
              user.photoURL || ""

          })
        );


        /*
          Change the Google button text
          after successful login.
        */

        const googleLogin =
          document.getElementById(
            "googleLogin"
          );


        if (googleLogin) {

          googleLogin.textContent =
            "SIGNED IN";

        }

      }

    }
  );

}


/*
  Firebase is loaded as a module,
  so wait briefly before checking.
*/

setTimeout(
  checkGoogleLogin,
  500
);

        button.classList.add(
          "selected"
        );


        selectedNetwork =
          button.dataset.network;


        walletArea.classList.add(
          "show"
        );


        amountArea.classList.add(
          "show"
        );


        walletAddress.value =
          "";


        withdrawAmount.value =
          "";


        withdrawSuccess.classList.remove(
          "show"
        );


        rules.classList.remove(
          "show"
        );


        /*
          Restore the normal success
          content in case a previous
          withdrawal showed NOT ENOUGH BTC.
        */

        withdrawSuccess.innerHTML = "";

      }

    );

  }

);


/* ==========================================
   WITHDRAWAL
========================================== */

withdrawButton.addEventListener(

  "click",

  function () {

    /*
      A network must be selected.
    */

    if (!selectedNetwork) {

      addActivity(

        "Withdrawal",

        "Select an address type."

      );

      return;

    }


    /*
      Get withdrawal amount.
    */

    const amount =

      Number(
        withdrawAmount.value
      );


    /*
      Invalid number.
    */

    if (
      !Number.isFinite(amount) ||
      amount <= 0
    ) {

      return;

    }


    /* ========================================
       NOT ENOUGH BTC
    ======================================== */

    if (
      amount > state.balance
    ) {

      /*
        IMPORTANT:

        Nothing is deducted.

        The balance stays exactly
        where it was.

        It can never become negative.
      */


      addActivity(

        "Withdrawal failed",

        "NOT ENOUGH BTC"

      );


      /*
        Show error design.
      */

      withdrawSuccess.innerHTML = `

        <div class="error-check">

          <svg viewBox="0 0 24 24">

            <path d="M12 8v5"></path>

            <circle
              cx="12"
              cy="16.5"
              r=".5"
              fill="currentColor"
              stroke="none"
            ></circle>

          </svg>

        </div>


        <h3>
          NOT ENOUGH BTC
        </h3>

      `;


      withdrawSuccess.classList.add(
        "show"
      );


      rules.classList.remove(
        "show"
      );


      return;

    }


    /* ========================================
       ENOUGH BTC
    ======================================== */

    state.balance -=
      amount;


    /*
      Protect against tiny JavaScript
      floating-point leftovers.
    */

    if (
      Math.abs(state.balance) <
      0.0000000005
    ) {

      state.balance = 0;

    }


    /*
      Save the new balance.
    */

    saveState();


    /*
      Update balance immediately.
    */

    updateUI();


    /* ========================================
       SUCCESS MESSAGE
    ======================================== */

    withdrawSuccess.innerHTML = `

      <div class="success-check">

        <svg viewBox="0 0 24 24">

          <path
            d="M5 12.5l4.2 4.2L19 7"
          ></path>

        </svg>

      </div>


      <h3>
        WITHDRAWAL SUBMITTED
      </h3>


      <button
        class="rules-button"
        id="rulesButton"
      >
        VIEW RULES
      </button>


      <div
        class="rules"
        id="rules"
      >

        <p>
          Withdrawal usually takes 24hrs.
        </p>


        <p>
          To avoid delay, make sure wallet
          address is correct.
        </p>

      </div>

    `;


    withdrawSuccess.classList.add(
      "show"
    );


    /*
      Reconnect VIEW RULES because
      the success HTML was recreated.
    */

    const newRulesButton =
      document.getElementById(
        "rulesButton"
      );


    const newRules =
      document.getElementById(
        "rules"
      );


    newRulesButton.addEventListener(

      "click",

      function () {

        newRules.classList.toggle(
          "show"
        );

      }

    );


    /* ========================================
       ACTIVITY
    ======================================== */

    addActivity(

      "Withdrawal submitted",

      formatBTC(amount) +
      " BTC withdrawal submitted."

    );

  }

);


/* ==========================================
   ORIGINAL RULES BUTTON
========================================== */

if (rulesButton) {

  rulesButton.addEventListener(

    "click",

    function () {

      rules.classList.toggle(
        "show"
      );

    }

  );

}


/* ==========================================
   PROFILE MODAL
========================================== */

const profileBtn =
  document.getElementById(
    "profileBtn"
  );


const profileModal =
  document.getElementById(
    "profileModal"
  );


const closeProfile =
  document.getElementById(
    "closeProfile"
  );


if (profileBtn) {

  profileBtn.addEventListener(

    "click",

    function () {

      profileModal.classList.add(
        "show"
      );

    }

  );

}


if (closeProfile) {

  closeProfile.addEventListener(

    "click",

    function () {

      profileModal.classList.remove(
        "show"
      );

    }

  );

}


/* ==========================================
   PAYMENT MODAL
========================================== */

const paymentButton =
  document.getElementById(
    "paymentButton"
  );


const paymentModal =
  document.getElementById(
    "paymentModal"
  );


const closePayment =
  document.getElementById(
    "closePayment"
  );


const closePaymentButton =
  document.getElementById(
    "closePaymentButton"
  );


if (paymentButton) {

  paymentButton.addEventListener(

    "click",

    function () {

      paymentModal.classList.add(
        "show"
      );

    }

  );

}


if (closePayment) {

  closePayment.addEventListener(

    "click",

    function () {

      paymentModal.classList.remove(
        "show"
      );

    }

  );

}


if (closePaymentButton) {

  closePaymentButton.addEventListener(

    "click",

    function () {

      paymentModal.classList.remove(
        "show"
      );

    }

  );

}


/* ==========================================
   CLOSE MODALS
========================================== */

window.addEventListener(

  "click",

  function (event) {

    if (
      event.target ===
      profileModal
    ) {

      profileModal.classList.remove(
        "show"
      );

    }


    if (
      event.target ===
      paymentModal
    ) {

      paymentModal.classList.remove(
        "show"
      );

    }

  }

);


/* ==========================================
   INITIALIZE
========================================== */

loadState();

updateUI();

miningLoop();