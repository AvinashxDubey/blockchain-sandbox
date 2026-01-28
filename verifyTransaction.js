import crypto from 'crypto';

// hashing function
function hash(data, algorithm = 'sha256') {
    return crypto.createHash(algorithm).update(data).digest('hex');
}

// hash the transaction data
function hashTransactions(transactions) {
    return transactions.map(tx => hash(tx));
}

// build the Merkle tree and return the root hash
function buildMerkleTree(hashes) {
    if (hashes.length === 1) return hashes[0];
    const newLevel = [];
    for (let i = 0; i < hashes.length; i += 2) {
        const left = hashes[i];
        const right = hashes[i + 1] || hashes[i];
        const combinedHash = hash(left + right);
        newLevel.push(combinedHash);
    }
    return buildMerkleTree(newLevel);
}

// generate Merkle proof for a transaction
function generateMerkleProof(hashes, index, transactions) {
    let proof = [];
    let level = hashes.slice();
    let idx = index;

    // we stop at root level
    while (level.length > 1) {
        // odd case handled by duplicating last hash
        if (level.length % 2 === 1) {
            level.push(level[level.length - 1]);
        }

        let siblingIndex = idx ^ 1;
        proof.push({
            hash: level[siblingIndex],
            position: siblingIndex > idx ? "right" : "left"
            // ,sibIdx: siblingIndex
        });

        // build next level
        const nextLevel = [];
        for (let i = 0; i < level.length; i += 2) {
            nextLevel.push(hash(level[i] + level[i + 1]));
        }

        idx = Math.floor(idx / 2);
        level = nextLevel;
    }

    return proof;
}


// simplified payment verification function
function verifyTxWithMerkleProof(txHash, proof, merkleRoot) {
    let currentHash = txHash;

    for (const p of proof) {
        if (p.position === 'left') {
            currentHash = hash(p.hash + currentHash);
        }
        else {
            currentHash = hash(currentHash + p.hash);
        }
    }

    return currentHash === merkleRoot;
}
const transactions = [
    "tx1",
    "tx2",
    "tx3",
    "tx4",
    "tx5" // odd count case
];
const txHashes = hashTransactions(transactions);
const merkleRoot = buildMerkleTree(txHashes);
const txIdx = 4;
const proof = generateMerkleProof(txHashes, txIdx, transactions);
console.log(`Merkle Proof for transaction ${transactions[txIdx]}:`, proof);
console.log("Merkle Root:", merkleRoot);
const txHashToVerify = txHashes[txIdx];
const isValid = verifyTxWithMerkleProof(txHashToVerify, proof, merkleRoot);
console.log(`Is the transaction ${transactions[txIdx]} valid?`, isValid);