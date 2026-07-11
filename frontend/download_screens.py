import urllib.request
import os

urls = {
    "dashboard": "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzQ0MWU4ZTA5YWI3MjRlNzU5ZjU3M2EwYjg3MGI0MDRjEgsSBxDTxMyNxRcYAZIBIwoKcHJvamVjdF9pZBIVQhM5MjUwMTc4NjA4NzMyODkwNDM1&filename=&opi=89354086",
    "generation": "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sX2EyMWI5NmZmYTk3ODRmNTQ4MzJmYTFkNGJjYmVlMjY2EgsSBxDTxMyNxRcYAZIBIwoKcHJvamVjdF9pZBIVQhM5MjUwMTc4NjA4NzMyODkwNDM1&filename=&opi=89354086",
    "documents": "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzY0Njc0MGU0YTE5YzQ1Mzc4YjQ1M2ZiYWIyM2Y0ZDczEgsSBxDTxMyNxRcYAZIBIwoKcHJvamVjdF9pZBIVQhM5MjUwMTc4NjA4NzMyODkwNDM1&filename=&opi=89354086",
    "preview": "https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ7Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpaCiVodG1sXzk0ZTllZGE1NWMyYTRmNjZhZmE1NmQ0YTU0YmNmNTM2EgsSBxDTxMyNxRcYAZIBIwoKcHJvamVjdF9pZBIVQhM5MjUwMTc4NjA4NzMyODkwNDM1&filename=&opi=89354086"
}

os.makedirs("scratch", exist_ok=True)
for name, url in urls.items():
    print(f"Downloading {name}...")
    try:
        urllib.request.urlretrieve(url, f"scratch/{name}.html")
    except Exception as e:
        print(f"Failed to download {name}: {e}")
