import { useCallback, useEffect, useRef, useState } from "react";
import { ethers } from "ethers";

const abi = [
  "event SubmitTransaction(address indexed owner,uint256 indexed txIndex,address indexed to,uint256 value,bytes data)",
  "event ConfirmTransaction(address indexed owner,uint256 indexed txIndex)",
  "event RevokeConfirmation(address indexed owner,uint256 indexed txIndex)",
  "event ExecuteTransaction(address indexed owner,uint256 indexed txIndex)",
  "event Deposit(address indexed sender,uint256 amount,uint256 balance)",
  "function getOwners() view returns (address[])",
  "function getTransaction(uint256) view returns (tuple(address to,uint256 value,bytes data,bool executed,uint256 numConfirmations))",
  "function getTransactionCount() view returns (uint256)",
  "function numConfirmationsRequired() view returns (uint256)",
  "function submitTransaction(address to,uint256 value,bytes data) returns (uint256)",
  "function confirmTransaction(uint256 txIndex)",
  "function revokeConfirmation(uint256 txIndex)",
  "function executeTransaction(uint256 txIndex)",
  "function isOwner(address) view returns (bool)",
  "function isConfirmed(uint256,address) view returns (bool)",
];

const initialSubmitForm = { to: "", value: "0", data: "0x" };

export default function App() {
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [account, setAccount] = useState("");
  const [rpcUrl, setRpcUrl] = useState("http://127.0.0.1:8545");
  const [privateKey, setPrivateKey] = useState("");
  const [contractAddress, setContractAddress] = useState("");
  const [contract, setContract] = useState(null);
  const [owners, setOwners] = useState([]);
  const [required, setRequired] = useState(null);
  const [txCount, setTxCount] = useState(null);
  const [txIndex, setTxIndex] = useState("");
  const [txDetails, setTxDetails] = useState(null);
  const [submitForm, setSubmitForm] = useState(initialSubmitForm);
  const [status, setStatus] = useState("Disconnected");
  const [balances, setBalances] = useState({});
  const ownersRef = useRef([]);
  const clearSigner = () => {
    setProvider(null);
    setSigner(null);
    setAccount("");
    setStatus("Disconnected");
  };

  const connect = useCallback(async () => {
    try {
      if (!rpcUrl) {
        setStatus("RPC URL required");
        return;
      }
      if (!privateKey || !privateKey.trim().startsWith("0x")) {
        setStatus("Private key must start with 0x");
        return;
      }
      const prov = new ethers.JsonRpcProvider(rpcUrl.trim(), undefined, {
        polling: false, // disable polling to avoid RPC spam; use manual refresh buttons
      });
      const wallet = new ethers.Wallet(privateKey.trim(), prov);
      const address = await wallet.getAddress();

      setProvider(prov);
      setSigner(wallet);
      setAccount(address);
      setStatus("Connected (RPC + PK)");
    } catch (err) {
      console.error(err);
      setStatus(err.message || "Connect failed");
    }
  }, [privateKey, rpcUrl]);

  const ensureContract = useCallback(() => {
    if (!contract) {
      setStatus("Load contract first");
      return false;
    }
    return true;
  }, [contract]);

  const refreshMeta = useCallback(
    async (instance = contract) => {
      if (!instance) return;
      if (typeof instance.getOwners !== "function") {
        setStatus("Contract ABI mismatch: missing getOwners");
        return;
      }
      try {
        const [o, r, n] = await Promise.all([
          instance.getOwners(),
          instance.numConfirmationsRequired(),
          instance.getTransactionCount(),
        ]);
        setOwners(o);
        ownersRef.current = o;
        setRequired(r.toString());
        setTxCount(n.toString());
        setStatus("Metadata refreshed");
      } catch (err) {
        console.error(err);
        setStatus(err.message || "Refresh failed");
      }
    },
    [contract]
  );

  const hasExpectedInterface = (instance) =>
    instance &&
    typeof instance.getOwners === "function" &&
    typeof instance.getTransactionCount === "function" &&
    typeof instance.numConfirmationsRequired === "function";

  const refreshBalances = useCallback(async () => {
    try {
      if (!provider) {
        setStatus("Connect signer first");
        return;
      }
      const addrs = [...ownersRef.current];
      const entries = await Promise.all(
        addrs.map(async (addr) => {
          const bal = await provider.getBalance(addr);
          return [addr, ethers.formatEther(bal)];
        })
      );
      if (ethers.isAddress(contractAddress.trim())) {
        const cBal = await provider.getBalance(contractAddress.trim());
        entries.push([`Contract (${contractAddress.trim()})`, ethers.formatEther(cBal)]);
      }
      setBalances(Object.fromEntries(entries));
      setStatus("Balances refreshed");
    } catch (err) {
      console.error(err);
      setStatus(err.message || "Balance refresh failed");
    }
  }, [contractAddress, provider]);

  // Re-bind contract to current signer when signer or address changes, without polling.
  useEffect(() => {
    const rebind = async () => {
      if (!signer || !ethers.isAddress(contractAddress.trim())) {
        setContract(null);
        return;
      }
      try {
        const instance = new ethers.Contract(contractAddress.trim(), abi, signer);
        if (!hasExpectedInterface(instance)) {
          setStatus("Contract ABI mismatch: expected MultiSigWallet");
          setContract(null);
          return;
        }
        setContract(instance);
        setStatus("Contract loaded (rebound)");
        await refreshMeta(instance);
        await refreshBalances();
      } catch (err) {
        console.error(err);
        setStatus(err.message || "Load failed");
      }
    };
    rebind();
  }, [contractAddress, signer, refreshBalances, refreshMeta]);

  const loadContract = useCallback(async () => {
    try {
      if (!signer) {
        setStatus("Connect signer first");
        return;
      }
      if (!ethers.isAddress(contractAddress.trim())) {
        setStatus("Invalid contract address");
        return;
      }

      const instance = new ethers.Contract(contractAddress.trim(), abi, signer);

      if (!hasExpectedInterface(instance)) {
        setStatus("Contract ABI mismatch: expected MultiSigWallet");
        setContract(null);
        return;
      }

      setContract(instance);
      setStatus("Contract loaded");
      await refreshMeta(instance);
      await refreshBalances();
    } catch (err) {
      console.error(err);
      setStatus(err.message || "Load failed");
    }
  }, [contractAddress, refreshBalances, refreshMeta, signer]);

  const readTx = useCallback(async () => {
    if (!ensureContract()) return;
    try {
      const idx = Number(txIndex);
      const tx = await contract.getTransaction(idx);
      setTxDetails({
        to: tx.to,
        value: tx.value ? ethers.formatEther(tx.value) : "0",
        data: tx.data,
        executed: tx.executed,
        numConfirmations: tx.numConfirmations?.toString?.() || `${tx.numConfirmations}`,
      });
      setStatus("Transaction loaded");
    } catch (err) {
      console.error(err);
      setStatus(err.shortMessage || err.message || "Read failed");
    }
  }, [contract, ensureContract, txIndex]);

  const submitTx = useCallback(async () => {
    if (!ensureContract()) return;
    try {
      const valueWei = ethers.parseEther(submitForm.value || "0");
      const tx = await contract.submitTransaction(submitForm.to, valueWei, submitForm.data);
      setStatus("Submitting...");
      await tx.wait();
      setStatus(`Submitted (tx: ${tx.hash})`);
      setSubmitForm(initialSubmitForm);
      await refreshMeta();
      await refreshBalances();
    } catch (err) {
      console.error(err);
      setStatus(err.shortMessage || err.reason || err.message || "Submit failed");
    }
  }, [contract, ensureContract, refreshBalances, refreshMeta, submitForm]);

  const confirmTx = useCallback(async () => {
    if (!ensureContract()) return;
    try {
      const tx = await contract.confirmTransaction(Number(txIndex));
      setStatus("Confirming...");
      await tx.wait();
      setStatus(`Confirmed (tx: ${tx.hash})`);
      await readTx();
      await refreshBalances();
      await refreshMeta();
    } catch (err) {
      console.error(err);
      setStatus(err.shortMessage || err.reason || err.message || "Confirm failed");
    }
  }, [contract, ensureContract, readTx, refreshBalances, txIndex]);

  const revokeTx = useCallback(async () => {
    if (!ensureContract()) return;
    try {
      const tx = await contract.revokeConfirmation(Number(txIndex));
      setStatus("Revoking...");
      await tx.wait();
      setStatus("Revoked");
      await readTx();
      await refreshBalances();
    } catch (err) {
      console.error(err);
      setStatus(err.shortMessage || err.reason || err.message || "Revoke failed");
    }
  }, [contract, ensureContract, readTx, refreshBalances, txIndex]);

  const executeTx = useCallback(async () => {
    if (!ensureContract()) return;
    try {
      const idx = Number(txIndex);
      const txInfo = await contract.getTransaction(idx);
      if (provider && ethers.isAddress(contractAddress.trim())) {
        const cBal = await provider.getBalance(contractAddress.trim());
        const needed = txInfo?.value ?? 0n;
        if (needed > cBal) {
          setStatus(
            `Insufficient contract balance. Needed ${ethers.formatEther(
              needed
            )} ETH, have ${ethers.formatEther(cBal)} ETH`
          );
          return;
        }
      }
      const tx = await contract.executeTransaction(idx);
      setStatus("Executing...");
      await tx.wait();
      setStatus(`Executed (tx: ${tx.hash})`);
      await readTx();
      await refreshBalances();
      await refreshMeta();
    } catch (err) {
      console.error(err);
      setStatus(err.shortMessage || err.reason || err.message || "Execute failed");
    }
  }, [contract, ensureContract, provider, contractAddress, readTx, refreshBalances, refreshMeta, txIndex]);

  return (
    <div className="page">
      <h1>MultiSig Wallet UI</h1>
      <p className="muted">React + ethers.js | Connect via RPC + private key</p>

      <div className="card">
        <div className="row">
          <div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button onClick={connect}>
                {account ? "Reconnect (RPC + PK)" : "Connect (RPC + PK)"}
              </button>
              <button className="secondary" onClick={clearSigner}>
                Disconnect
              </button>
            </div>
            <p className="muted">Account: {account || "not connected"}</p>
          </div>
          <div>
            <label>RPC URL</label>
            <input
              value={rpcUrl}
              onChange={(e) => setRpcUrl(e.target.value)}
              placeholder="http://127.0.0.1:8545"
            />
            <label style={{ marginTop: 8 }}>Private key (0x...)</label>
            <input
              value={privateKey}
              onChange={(e) => setPrivateKey(e.target.value)}
              placeholder="0x..."
            />
            <label>Contract address</label>
            <input
              value={contractAddress}
              onChange={(e) => setContractAddress(e.target.value)}
              placeholder="0x..."
            />
            <button className="secondary" style={{ marginTop: 8 }} onClick={loadContract}>
              Load Contract
            </button>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="row">
          <div>
            <h3>Metadata</h3>
            <p>Owners: {owners.length ? owners.join(", ") : "—"}</p>
            <p>Required: {required ?? "—"}</p>
            <p>Tx count: {txCount ?? "—"}</p>
            <button className="secondary" onClick={refreshMeta} disabled={!contract}>
              Refresh
            </button>
            <div style={{ marginTop: 8 }}>
              <p>Balances:</p>
              <div className="status" style={{ minHeight: 0 }}>
                {Object.keys(balances).length
                  ? Object.entries(balances)
                      .map(([addr, bal]) => `${addr}: ${bal} ETH`)
                      .join("\n")
                  : "—"}
              </div>
              <button className="secondary" style={{ marginTop: 8 }} onClick={refreshBalances} disabled={!contract}>
                Refresh Balances
              </button>
            </div>
          </div>
          <div>
            <h3>Submit Tx</h3>
            <label>To</label>
            <input
              value={submitForm.to}
              onChange={(e) => setSubmitForm({ ...submitForm, to: e.target.value })}
              placeholder="0x..."
            />
            <label>Value (ETH)</label>
            <input
              value={submitForm.value}
              onChange={(e) => setSubmitForm({ ...submitForm, value: e.target.value })}
            />
            <label>Data (hex)</label>
            <textarea
              rows="3"
              value={submitForm.data}
              onChange={(e) => setSubmitForm({ ...submitForm, data: e.target.value })}
            />
            <button style={{ marginTop: 8 }} onClick={submitTx}>
              Submit Transaction
            </button>
          </div>
        </div>
      </div>

      <div className="card">
        <h3>Manage Transaction</h3>
        <div className="row">
          <div>
            <label>Tx Index</label>
            <input value={txIndex} onChange={(e) => setTxIndex(e.target.value)} placeholder="0" />
            <div className="tx-actions">
              <button className="secondary" onClick={readTx}>
                Read
              </button>
              <button onClick={confirmTx}>Confirm</button>
              <button onClick={revokeTx}>Revoke</button>
              <button onClick={executeTx}>Execute</button>
            </div>
          </div>
          <div>
            <label>Tx Details</label>
            <div className="status">
              {txDetails ? JSON.stringify(txDetails, null, 2) : "No transaction loaded"}
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <h3>Status</h3>
        <div className="status">{status}</div>
      </div>
    </div>
  );
}
