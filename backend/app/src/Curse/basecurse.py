class BaseCurse:
    def __init__(self, id, name, description, icon_path):
        self.name = name
        self.id = id
        self.description = description
        self.icon_path = icon_path

    def to_dict(self):
        return {
            "name": self.name,
            "id" : self.id,
            "description": self.description,
            "icon_path": self.icon_path
        }

    
    