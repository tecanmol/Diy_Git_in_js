//This is a self-running function
;(function () {
   
    //This creates a Commit object
    function Commit(id,parent,message){
        this.id = id;
        this.parent = parent || []; //previous commit
        this.message = message;
    }

    function Branch(name,commit){
        this.name = name;
        this.commit = commit;
        
    }

    // This represents the repository
    function Git(name){
        this.name  = name;
        this.lastCommitId = -1;
        this.branches = []

        let master = new Branch("master", null); // null is passed as we don't have any commit yet.
        this.branches.push(master);

        this.HEAD = master; // HEAD points to current branch.
    }

   

    Git.prototype.commit = function(message){
        //pass current latest commit as parent
        let commit = new Commit(++this.lastCommitId, this.HEAD.commit ? [this.HEAD.commit] : [],message);
        this.HEAD.commit = commit;
        return commit
    }

    Git.prototype.log = function(){
        let commit = this.HEAD.commit;
        let history = [];
        
        while(commit){
            history.push(commit);
            commit = commit.parents && commit.parents[0];
        }
        return history
    }

    Git.prototype.checkout = function(branchName){
       for(let i=this.branches.length;i--;){
        if(this.branches[i].name == branchName){
         console.log("Switched to existing branch: " + branchName);
         this.HEAD = this.branches[i];
         return this;
        } 
       }

       //if branch is not found create one
       let newBranch = new Branch(branchName, this.HEAD.commit);
       this.branches.push(newBranch);
       this.HEAD= newBranch;

       console.log("Switched to new branch: " + branchName);
       return this;
    }

    Git.prototype.merge = function(branchName){
        // 1. Find target branch
        let targetBranch = null;
        for(let b of this.branches){
            if(b.name === branchName){
                targetBranch = b;
                break;
            }
        }

        if(!targetBranch){
            console.log("Branch not found");
            return this;
        }

        let current  = this.HEAD.commit;
        let target = targetBranch.commit;

        // 2. Check fast-forward (is current in target history?)
        let temp = target;
        while(temp){
            if(temp===current){
                this.HEAD.commit = target;
                console.log("Fast-forward merge");
                return this;
            }
           temp = temp.parents && temp.parents[0];
        }
        
        // 3. Check already up-to-date (is target in current history?)
        temp = current;
        while(temp){
            if(temp === target){
                console.log("Already up to date");
                return this;
            }
            temp = temp.parents && temp.parents[0];
        }

        // 4. Real merge → create merge commit
        let mergeCommit = new Commit(
            ++this.lastCommitId,
            [current, target], // TWO parents
            `Merge branch ${branchName}`
        );

        this.HEAD.commit = mergeCommit;

        console.log("Merge commit created");
        return this;

    }
    // This represents your repository
    global.Git = Git;
})();

let repo = new Git("Test");

repo.commit("First commit");
repo.commit("Second commit");

repo.checkout("feature");
repo.commit("Feature commit 1");

repo.checkout("master");
repo.commit("Master commit 3");

repo.merge("feature");

console.log(repo.log());